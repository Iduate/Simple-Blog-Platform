import jwt, { type SignOptions } from 'jsonwebtoken';

import { loadEnv } from '../config/env.js';
import type { UserRole } from '../models/user.js';

export interface TokenPayload {
  sub: string;
  role: UserRole;
}

export interface AuthToken {
  token: string;
  expiresIn: string;
}

export const createToken = (payload: TokenPayload): AuthToken => {
  const env = loadEnv();
  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  const token = jwt.sign(payload, env.JWT_SECRET, options);
  return { token, expiresIn: env.JWT_EXPIRES_IN };
};

export const verifyToken = (token: string): TokenPayload => {
  const env = loadEnv();
  return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
};
