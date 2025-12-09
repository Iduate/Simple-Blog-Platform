import type { ObjectId } from 'mongodb';

export type UserRole = 'AUTHOR' | 'READER';

export interface UserDocument {
  _id?: ObjectId;
  email: string;
  passwordHash: string;
  role: UserRole;
  displayName: string;
  createdAt: Date;
}

export interface PublicUserProfile {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

export const toPublicUserProfile = (user: UserDocument): PublicUserProfile => ({
  id: user._id?.toString() ?? '',
  email: user.email,
  displayName: user.displayName,
  role: user.role,
  createdAt: user.createdAt.toISOString()
});
