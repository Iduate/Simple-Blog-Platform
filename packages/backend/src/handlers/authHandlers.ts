import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from 'aws-lambda';

import { created, ok } from '../http/httpResponses.js';
import { parseJsonBody } from '../http/requestParser.js';
import { initiateKycSession, listAuthors, loginUser, registerUser } from '../services/authService.js';
import { handleKycWebhook } from '../services/deepidvService.js';
import { getAuthContext } from '../utils/authContext.js';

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

export const kycWebhookHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const body = parseJsonBody(event);
  const signature =
    event.headers?.['deepidv-signature'] ||
    event.headers?.['Deepidv-Signature'] ||
    event.headers?.['DEEPIDV-SIGNATURE'];
  const result = await handleKycWebhook(body, signature);
  return ok(result);
};

export const initiateKycSessionHandler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  const ctx = getAuthContext(event);
  const profile = await initiateKycSession(ctx.userId);
  return ok(profile);
};
