import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from 'aws-lambda';

import { created, ok } from '../http/httpResponses.js';
import { parseJsonBody } from '../http/requestParser.js';
import { listAuthors, loginUser, registerUser } from '../services/authService.js';

export const registerHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const body = parseJsonBody(event);
  const authResult = await registerUser(body);
  return created(authResult);
};

export const loginHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const body = parseJsonBody(event);
  const authResult = await loginUser(body);
  return ok(authResult);
};

export const listAuthorsHandler = async (): Promise<APIGatewayProxyStructuredResultV2> => {
  const authors = await listAuthors();
  return ok(authors);
};
