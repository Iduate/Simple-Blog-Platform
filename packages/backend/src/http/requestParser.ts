import type { APIGatewayProxyEventV2 } from 'aws-lambda';

import { HttpError } from './errors.js';

export const parseJsonBody = <T>(event: APIGatewayProxyEventV2): T => {
  if (!event.body) {
    throw new HttpError(400, 'Request body is required');
  }

  try {
    return JSON.parse(event.body) as T;
  } catch {
    throw new HttpError(400, 'Invalid JSON payload');
  }
};
