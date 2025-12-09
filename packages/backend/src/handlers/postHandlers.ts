import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from 'aws-lambda';

import { HttpError } from '../http/errors.js';
import { badRequest, created, noContent, ok } from '../http/httpResponses.js';
import { parseJsonBody } from '../http/requestParser.js';
import {
  createAuthorPost,
  deleteAuthorPost,
  getAuthorPost,
  getPublicPost,
  listAuthorPosts,
  listPublicPosts,
  updateAuthorPost
} from '../services/postService.js';
import { getAuthContext } from '../utils/authContext.js';

const ensureAuthor = (role: string) => {
  if (role !== 'AUTHOR') {
    throw new HttpError(403, 'Author permissions required');
  }
};

export const createPostHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const ctx = getAuthContext(event);
  ensureAuthor(ctx.role);
  const body = parseJsonBody(event);
  const post = await createAuthorPost(ctx.userId, body);
  return created(post);
};

export const updatePostHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const ctx = getAuthContext(event);
  ensureAuthor(ctx.role);
  const postId = event.pathParameters?.id;
  if (!postId) {
    return badRequest('Post id missing in path');
  }
  const body = parseJsonBody(event);
  const post = await updateAuthorPost(ctx.userId, postId, body);
  return ok(post);
};

export const deletePostHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const ctx = getAuthContext(event);
  ensureAuthor(ctx.role);
  const postId = event.pathParameters?.id;
  if (!postId) {
    return badRequest('Post id missing in path');
  }
  await deleteAuthorPost(ctx.userId, postId);
  return noContent();
};

export const listAuthorPostsHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const ctx = getAuthContext(event);
  ensureAuthor(ctx.role);
  const posts = await listAuthorPosts(ctx.userId);
  return ok(posts);
};

export const getAuthorPostHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const ctx = getAuthContext(event);
  ensureAuthor(ctx.role);
  const postId = event.pathParameters?.id;
  if (!postId) {
    return badRequest('Post id missing in path');
  }
  const post = await getAuthorPost(ctx.userId, postId);
  return ok(post);
};

export const listPublicPostsHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const { queryStringParameters } = event;
  const page = Number(queryStringParameters?.page ?? '1');
  const pageSize = Number(queryStringParameters?.pageSize ?? '10');
  const tag = queryStringParameters?.tag;
  const category = queryStringParameters?.category;
  const search = queryStringParameters?.search;
  const posts = await listPublicPosts({ page, pageSize, tag, category, search });
  return ok(posts);
};

export const getPostHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const postId = event.pathParameters?.id;
  if (!postId) {
    return badRequest('Post id missing in path');
  }
  const post = await getPublicPost(postId);
  return ok(post);
};
