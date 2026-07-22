import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from 'aws-lambda';

import { HttpError } from '../http/errors.js';
import { notFound, serverError } from '../http/httpResponses.js';
import {
  initiateKycSessionHandler,
  kycWebhookHandler,
  listAuthorsHandler,
  loginHandler,
  registerHandler
} from './authHandlers.js';
import {
  createPostHandler,
  deletePostHandler,
  getAuthorPostHandler,
  getPostHandler,
  listAuthorPostsHandler,
  listPublicPostsHandler,
  updatePostHandler
} from './postHandlers.js';

interface RouteDefinition {
  method: string;
  template: string;
  pattern: RegExp;
  keys: string[];
  handler: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyStructuredResultV2>;
}

const compileRoute = (
  method: string,
  template: string,
  handler: (event: APIGatewayProxyEventV2) => Promise<APIGatewayProxyStructuredResultV2>
): RouteDefinition => {
  const keys: string[] = [];
  const pattern = new RegExp(
    '^' +
      template
        .replace(/\//g, '\\/')
        .replace(/:([A-Za-z0-9_]+)/g, (_match, key) => {
          keys.push(key);
          return '([^/]+)';
        }) +
      '$'
  );
  return { method, template, pattern, keys, handler };
};

const routes: RouteDefinition[] = [
  compileRoute('POST', '/auth/register', registerHandler),
  compileRoute('POST', '/auth/login', loginHandler),
  compileRoute('GET', '/authors', listAuthorsHandler),
  compileRoute('POST', '/webhooks/deepidv', kycWebhookHandler),
  compileRoute('POST', '/auth/kyc/session', initiateKycSessionHandler),
  compileRoute('GET', '/posts', listPublicPostsHandler),
  compileRoute('GET', '/posts/:id', getPostHandler),
  compileRoute('POST', '/author/posts', createPostHandler),
  compileRoute('GET', '/author/posts', listAuthorPostsHandler),
  compileRoute('GET', '/author/posts/:id', getAuthorPostHandler),
  compileRoute('PATCH', '/author/posts/:id', updatePostHandler),
  compileRoute('DELETE', '/author/posts/:id', deletePostHandler)
];

const matchRoute = (method: string, path: string) => {
  for (const route of routes) {
    if (route.method !== method) {
      continue;
    }
    const match = route.pattern.exec(path);
    if (match) {
      const params: Record<string, string> = {};
      route.keys.forEach((key, index) => {
        params[key] = match[index + 1];
      });
      return { route, params };
    }
  }
  return null;
};

export const handleHttpEvent = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  try {
    const method = event.requestContext.http?.method;
    const path = event.rawPath ?? event.requestContext.http?.path ?? '/';
    if (!method || !path) {
      return notFound();
    }

    const match = matchRoute(method, path);
    if (!match) {
      return notFound();
    }

    event.pathParameters = { ...event.pathParameters, ...match.params };
    return await match.route.handler(event);
  } catch (error) {
    if (error instanceof HttpError) {
      return {
        statusCode: error.statusCode,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: error.message })
      };
    }

    console.error('Unexpected error', error);
    return serverError();
  }
};
