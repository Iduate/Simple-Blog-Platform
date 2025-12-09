import type { APIGatewayProxyStructuredResultV2 } from 'aws-lambda';

interface ResponsePayload<T> {
  data?: T;
  error?: string;
  meta?: Record<string, unknown>;
}

const baseHeaders = {
  'Content-Type': 'application/json'
};

export const jsonResponse = <T>(statusCode: number, payload: ResponsePayload<T>): APIGatewayProxyStructuredResultV2 => ({
  statusCode,
  headers: baseHeaders,
  body: JSON.stringify(payload)
});

export const ok = <T>(data: T, meta?: Record<string, unknown>) => jsonResponse(200, { data, meta });
export const created = <T>(data: T) => jsonResponse(201, { data });
export const noContent = () => ({
  statusCode: 204,
  headers: baseHeaders,
  body: ''
});
export const badRequest = (message: string) => jsonResponse(400, { error: message });
export const unauthorized = (message = 'Unauthorized') => jsonResponse(401, { error: message });
export const forbidden = (message = 'Forbidden') => jsonResponse(403, { error: message });
export const notFound = (message = 'Not found') => jsonResponse(404, { error: message });
export const serverError = (message = 'Internal server error') => jsonResponse(500, { error: message });
