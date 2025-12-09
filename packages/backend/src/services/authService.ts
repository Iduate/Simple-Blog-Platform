import { z } from 'zod';

import { HttpError } from '../http/errors.js';
import type { PublicUserProfile, UserDocument, UserRole } from '../models/user.js';
import { createUser, findUserByEmail, listAuthorProfiles } from '../repositories/userRepository.js';
import { createToken } from '../utils/jwt.js';
import { hashPassword, verifyPassword } from '../utils/password.js';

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
  createdAt: user.createdAt.toISOString()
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
    createdAt: now
  };

  const createdUser = await createUser(user);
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
