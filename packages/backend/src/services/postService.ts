import { ObjectId } from 'mongodb';
import { z } from 'zod';

import { HttpError } from '../http/errors.js';
import type { PostDocument, PublicPost, PublishStatus } from '../models/post.js';
import { toPublicPost } from '../models/post.js';
import {
  createPost,
  deletePost,
  findPostById,
  listPostsByAuthor,
  listPublishedPosts,
  updatePost
} from '../repositories/postRepository.js';

const postSchema = z.object({
  title: z.string().min(3),
  content: z.string().min(10),
  tags: z.array(z.string()).default([]),
  categories: z.array(z.string()).default([]),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT')
});

export const createAuthorPost = async (authorId: string, payload: unknown): Promise<PublicPost> => {
  const data = postSchema.parse(payload);
  const now = new Date();
  const post: Omit<PostDocument, '_id'> = {
    authorId: new ObjectId(authorId),
    title: data.title,
    content: data.content,
    tags: data.tags,
    categories: data.categories,
    status: data.status as PublishStatus,
    createdAt: now,
    updatedAt: now
  };

  const created = await createPost(post);
  return toPublicPost(created);
};

export const updateAuthorPost = async (
  authorId: string,
  postId: string,
  payload: unknown
): Promise<PublicPost> => {
  const data = postSchema.partial().parse(payload);
  const updated = await updatePost(postId, authorId, data);
  if (!updated) {
    throw new HttpError(404, 'Post not found');
  }
  return toPublicPost(updated);
};

export const deleteAuthorPost = async (authorId: string, postId: string) => {
  const deleted = await deletePost(postId, authorId);
  if (!deleted) {
    throw new HttpError(404, 'Post not found');
  }
};

export const listAuthorPosts = async (authorId: string): Promise<PublicPost[]> => {
  const posts = await listPostsByAuthor(authorId);
  return posts.map(toPublicPost);
};

export const listPublicPosts = async (params: {
  page?: number | string;
  pageSize?: number | string;
  tag?: string;
  category?: string;
  search?: string;
}): Promise<{ posts: PublicPost[]; total: number; page: number; pageSize: number }> => {
  const parsedPage = Number(params.page ?? 1);
  const parsedPageSize = Number(params.pageSize ?? 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const pageSizeCandidate = Number.isFinite(parsedPageSize) && parsedPageSize > 0 ? parsedPageSize : 10;
  const pageSize = Math.min(20, pageSizeCandidate);
  const { posts, total } = await listPublishedPosts(page, pageSize, params);
  return {
    posts: posts.map(toPublicPost),
    total,
    page,
    pageSize
  };
};

export const getPublicPost = async (id: string): Promise<PublicPost> => {
  const post = await findPostById(id);
  if (!post || post.status !== 'PUBLISHED') {
    throw new HttpError(404, 'Post not found');
  }
  return toPublicPost(post);
};

export const getAuthorPost = async (authorId: string, postId: string): Promise<PublicPost> => {
  const post = await findPostById(postId);
  if (!post || post.authorId.toString() !== authorId) {
    throw new HttpError(404, 'Post not found');
  }
  return toPublicPost(post);
};
