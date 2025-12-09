import type { ObjectId } from 'mongodb';

export type PublishStatus = 'DRAFT' | 'PUBLISHED';

export interface PostDocument {
  _id?: ObjectId;
  authorId: ObjectId;
  title: string;
  content: string;
  tags: string[];
  categories: string[];
  status: PublishStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicPost {
  id: string;
  authorId: string;
  title: string;
  content: string;
  tags: string[];
  categories: string[];
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export const toPublicPost = (post: PostDocument): PublicPost => ({
  id: post._id?.toString() ?? '',
  authorId: post.authorId.toString(),
  title: post.title,
  content: post.content,
  tags: post.tags,
  categories: post.categories,
  status: post.status,
  createdAt: post.createdAt.toISOString(),
  updatedAt: post.updatedAt.toISOString()
});
