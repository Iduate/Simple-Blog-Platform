import { ObjectId } from 'mongodb';

import { getDatabase } from '../config/mongo.js';
import type { PostDocument, PublishStatus } from '../models/post.js';

const collection = async () => (await getDatabase()).collection<PostDocument>('posts');

export const createPost = async (post: Omit<PostDocument, '_id'>) => {
  const posts = await collection();
  const doc = { ...post } satisfies Omit<PostDocument, '_id'>;
  const { insertedId } = await posts.insertOne(doc);
  return { ...doc, _id: insertedId } as PostDocument;
};

export const updatePost = async (
  id: string,
  authorId: string,
  updates: Partial<Omit<PostDocument, '_id' | 'authorId'>>
) => {
  const posts = await collection();
  const result = await posts.findOneAndUpdate(
    { _id: new ObjectId(id), authorId: new ObjectId(authorId) },
    { $set: { ...updates, updatedAt: new Date() } },
    { returnDocument: 'after' }
  );
  return result ?? null;
};

export const deletePost = async (id: string, authorId: string) => {
  const posts = await collection();
  const result = await posts.deleteOne({ _id: new ObjectId(id), authorId: new ObjectId(authorId) });
  return result.deletedCount === 1;
};

export const findPostById = async (id: string) => {
  const posts = await collection();
  return posts.findOne({ _id: new ObjectId(id) });
};

export interface PaginatedPosts {
  posts: PostDocument[];
  total: number;
}

export const listPublishedPosts = async (
  page: number,
  pageSize: number,
  filters?: { tag?: string; category?: string; search?: string }
): Promise<PaginatedPosts> => {
  const posts = await collection();
  const query: Record<string, unknown> = { status: 'PUBLISHED' satisfies PublishStatus };

  if (filters?.tag) {
    query.tags = filters.tag;
  }

  if (filters?.category) {
    query.categories = filters.category;
  }

  if (filters?.search) {
    query.$text = { $search: filters.search };
  }

  const cursor = posts.find(query).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize);
  const [items, total] = await Promise.all([cursor.toArray(), posts.countDocuments(query)]);

  return { posts: items, total };
};

export const listPostsByAuthor = async (authorId: string) => {
  const posts = await collection();
  return posts
    .find({ authorId: new ObjectId(authorId) })
    .sort({ updatedAt: -1 })
    .toArray();
};
