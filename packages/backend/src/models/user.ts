import type { ObjectId } from 'mongodb';

export type UserRole = 'AUTHOR' | 'READER';
export type KycStatus = 'PENDING' | 'SUBMITTED' | 'VERIFIED' | 'REJECTED' | 'NOT_STARTED';

export interface UserDocument {
  _id?: ObjectId;
  email: string;
  passwordHash: string;
  role: UserRole;
  displayName: string;
  createdAt: Date;
  kycStatus: KycStatus;
  kycSessionId?: string;
  kycUrl?: string;
}

export interface PublicUserProfile {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
  kycStatus: KycStatus;
  kycSessionId?: string;
  kycUrl?: string;
}

export const toPublicUserProfile = (user: UserDocument): PublicUserProfile => ({
  id: user._id?.toString() ?? '',
  email: user.email,
  displayName: user.displayName,
  role: user.role,
  createdAt: user.createdAt.toISOString(),
  kycStatus: user.kycStatus ?? 'NOT_STARTED',
  kycSessionId: user.kycSessionId,
  kycUrl: user.kycUrl
});
