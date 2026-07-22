import { ObjectId } from 'mongodb';

import { getDatabase } from '../config/mongo.js';
import type { KycStatus, PublicUserProfile, UserDocument, UserRole } from '../models/user.js';
import { toPublicUserProfile } from '../models/user.js';

const collection = async () => (await getDatabase()).collection<UserDocument>('users');

export const findUserByEmail = async (email: string) => {
  const users = await collection();
  return users.findOne({ email });
};

export const findUserById = async (id: string) => {
  const users = await collection();
  return users.findOne({ _id: new ObjectId(id) });
};

export const findUserByKycSessionId = async (kycSessionId: string) => {
  const users = await collection();
  return users.findOne({ kycSessionId });
};

export const createUser = async (user: Omit<UserDocument, '_id'>) => {
  const users = await collection();
  const doc = { ...user } satisfies Omit<UserDocument, '_id'>;
  const { insertedId } = await users.insertOne(doc);
  return { ...doc, _id: insertedId } as UserDocument;
};

export const updateUserKyc = async (
  id: string,
  updates: { kycStatus: KycStatus; kycSessionId?: string; kycUrl?: string }
) => {
  const users = await collection();
  await users.updateOne({ _id: new ObjectId(id) }, { $set: updates });
};

export const listAuthorProfiles = async (): Promise<PublicUserProfile[]> => {
  const users = await collection();
  const cursor = users.find({ role: 'AUTHOR' satisfies UserRole });
  const results: PublicUserProfile[] = [];
  for await (const doc of cursor) {
    results.push(toPublicUserProfile(doc));
  }
  return results;
};

