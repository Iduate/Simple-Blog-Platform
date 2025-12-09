import type { APIGatewayProxyEventV2 } from 'aws-lambda';

import { HttpError } from '../http/errors.js';
import { verifyToken } from './jwt.js';

export interface AuthContext {
  userId: string;
  role: 'AUTHOR' | 'READER';
}

export const getAuthContext = (event: APIGatewayProxyEventV2): AuthContext => {
  const header = event.headers?.authorization ?? event.headers?.Authorization;
  if (!header) {
    throw new HttpError(401, 'Missing Authorization header');
  }

  const [, token] = header.split(' ');
  if (!token) {
    throw new HttpError(401, 'Invalid Authorization header');
  }

  const payload = verifyToken(token);
  return { userId: payload.sub, role: payload.role };
};
