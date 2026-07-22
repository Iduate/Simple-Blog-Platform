import { z } from 'zod';

import { HttpError } from '../http/errors.js';
import type { PublicUserProfile, UserDocument, UserRole } from '../models/user.js';
import {
  createUser,
  findUserByEmail,
  findUserById,
  listAuthorProfiles,
  updateUserKyc
} from '../repositories/userRepository.js';
import { createToken } from '../utils/jwt.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { createKycSession } from './deepidvService.js';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(2),
  role: z.enum(['AUTHOR', 'READER']).default('READER')
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export interface AuthResult {
  token: string;
  expiresIn: string;
  profile: PublicUserProfile;
}

const toProfile = (user: UserDocument): PublicUserProfile => ({
  id: user._id?.toString() ?? '',
  email: user.email,
  displayName: user.displayName,
  role: user.role,
  createdAt: user.createdAt.toISOString(),
  kycStatus: user.kycStatus ?? 'NOT_STARTED',
  kycSessionId: user.kycSessionId,
  kycUrl: user.kycUrl
});

export const registerUser = async (payload: unknown): Promise<AuthResult> => {
  const data = registerSchema.parse(payload);
  const existing = await findUserByEmail(data.email);
  if (existing) {
    throw new HttpError(409, 'Email already registered');
  }

  const passwordHash = await hashPassword(data.password);
  const now = new Date();
  const user: Omit<UserDocument, '_id'> = {
    email: data.email.toLowerCase(),
    passwordHash,
    role: data.role as UserRole,
    displayName: data.displayName,
    createdAt: now,
    kycStatus: 'NOT_STARTED'
  };

  let createdUser = await createUser(user);

  try {
    const userId = createdUser._id?.toString() ?? '';
    const session = await createKycSession(userId, createdUser.email, createdUser.displayName);
    await updateUserKyc(userId, {
      kycStatus: 'PENDING',
      kycSessionId: session.id,
      kycUrl: session.session_url
    });
    createdUser = {
      ...createdUser,
      kycStatus: 'PENDING',
      kycSessionId: session.id,
      kycUrl: session.session_url
    };
  } catch (error) {
    console.error('Failed to auto-create KYC session on registration:', error);
  }

  const authToken = createToken({ sub: createdUser._id?.toString() ?? '', role: createdUser.role });
  return { token: authToken.token, expiresIn: authToken.expiresIn, profile: toProfile(createdUser) };
};

export const loginUser = async (payload: unknown): Promise<AuthResult> => {
  const data = loginSchema.parse(payload);
  const user = await findUserByEmail(data.email.toLowerCase());
  if (!user) {
    throw new HttpError(401, 'Invalid credentials');
  }

  const valid = await verifyPassword(data.password, user.passwordHash);
  if (!valid) {
    throw new HttpError(401, 'Invalid credentials');
  }

  const authToken = createToken({ sub: user._id?.toString() ?? '', role: user.role });
  return { token: authToken.token, expiresIn: authToken.expiresIn, profile: toProfile(user) };
};

export const listAuthors = async (): Promise<PublicUserProfile[]> => listAuthorProfiles();

export const initiateKycSession = async (userId: string): Promise<PublicUserProfile> => {
  const user = await findUserById(userId);
  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  const session = await createKycSession(userId, user.email, user.displayName);
  await updateUserKyc(userId, {
    kycStatus: 'PENDING',
    kycSessionId: session.id,
    kycUrl: session.session_url
  });

  const updatedUser: UserDocument = {
    ...user,
    kycStatus: 'PENDING',
    kycSessionId: session.id,
    kycUrl: session.session_url
  };

  return toProfile(updatedUser);
};
