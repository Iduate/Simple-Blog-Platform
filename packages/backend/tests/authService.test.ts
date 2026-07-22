import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { registerUser, loginUser } from '../src/services/authService.js';
import { HttpError } from '../src/http/errors.js';

const userRepoMocks = vi.hoisted(() => ({
  findUserByEmail: vi.fn(),
  findUserById: vi.fn(),
  createUser: vi.fn(),
  listAuthorProfiles: vi.fn(),
  updateUserKyc: vi.fn()
}));

const passwordMocks = vi.hoisted(() => ({
  hashPassword: vi.fn(),
  verifyPassword: vi.fn()
}));

const mockCreateToken = vi.hoisted(() => vi.fn());

const deepidvMocks = vi.hoisted(() => ({
  createKycSession: vi.fn(),
  verifyWebhookSignature: vi.fn(),
  handleKycWebhook: vi.fn()
}));

vi.mock('../src/repositories/userRepository.js', () => userRepoMocks);
vi.mock('../src/utils/password.js', () => passwordMocks);
vi.mock('../src/utils/jwt.js', () => ({
  createToken: mockCreateToken
}));
vi.mock('../src/services/deepidvService.js', () => deepidvMocks);

const { findUserByEmail: mockFindUserByEmail, createUser: mockCreateUser, updateUserKyc: mockUpdateUserKyc } = userRepoMocks;
const { hashPassword: mockHashPassword, verifyPassword: mockVerifyPassword } = passwordMocks;
const { createKycSession: mockCreateKycSession } = deepidvMocks;

beforeEach(() => {
  vi.clearAllMocks();
  process.env.MONGODB_URI = 'mongodb://localhost:27017';
  process.env.DATABASE_NAME = 'test-db';
  process.env.JWT_SECRET = 'test_jwt_secret_must_be_long_enough_12345';
  mockCreateToken.mockReturnValue({ token: 'token', expiresIn: '1d' });
  mockCreateKycSession.mockResolvedValue({ id: 'test_session_id', session_url: 'https://app.deepidv.com/test_session_id' });
});

describe('registerUser', () => {
  it('registers a new reader by hashing the password', async () => {
    mockFindUserByEmail.mockResolvedValue(null);
    mockHashPassword.mockResolvedValue('hashed');
    const newUser = {
      _id: new ObjectId('6566f1b19f7b4b3dd8e62b11'),
      email: 'reader@example.com',
      passwordHash: 'hashed',
      role: 'READER' as const,
      displayName: 'Reader',
      createdAt: new Date()
    };
    mockCreateUser.mockResolvedValue(newUser);

    const result = await registerUser({
      email: 'reader@example.com',
      password: 'supersecret',
      displayName: 'Reader'
    });

    expect(mockHashPassword).toHaveBeenCalledWith('supersecret');
    expect(mockCreateUser).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'reader@example.com', passwordHash: 'hashed', kycStatus: 'NOT_STARTED' })
    );
    expect(mockCreateKycSession).toHaveBeenCalledWith('6566f1b19f7b4b3dd8e62b11', 'reader@example.com', 'Reader');
    expect(mockUpdateUserKyc).toHaveBeenCalledWith('6566f1b19f7b4b3dd8e62b11', {
      kycStatus: 'PENDING',
      kycSessionId: 'test_session_id',
      kycUrl: 'https://app.deepidv.com/test_session_id'
    });
    expect(result.token).toBe('token');
    expect(result.profile.email).toBe('reader@example.com');
    expect(result.profile.role).toBe('READER');
    expect(result.profile.kycStatus).toBe('PENDING');
  });

  it('rejects duplicate emails', async () => {
    mockFindUserByEmail.mockResolvedValue({} as never);
    await expect(
      registerUser({ email: 'duplicate@example.com', password: 'secret123', displayName: 'Dup' })
    ).rejects.toThrow(HttpError);
  });
});

describe('loginUser', () => {
  it('rejects invalid credentials', async () => {
    mockFindUserByEmail.mockResolvedValue(null);
    await expect(loginUser({ email: 'missing@example.com', password: 'secret123' })).rejects.toThrow(
      HttpError
    );
  });

  it('returns a token for valid credentials', async () => {
    const user = {
      _id: new ObjectId('6566f1b19f7b4b3dd8e62b11'),
      email: 'reader@example.com',
      passwordHash: 'hashed',
      role: 'READER' as const,
      displayName: 'Reader',
      createdAt: new Date()
    };
    mockFindUserByEmail.mockResolvedValue(user);
    mockVerifyPassword.mockResolvedValue(true);

    const result = await loginUser({ email: 'reader@example.com', password: 'secret123' });
    expect(mockVerifyPassword).toHaveBeenCalled();
    expect(result.profile.id).toBe(user._id.toString());
  });
});
