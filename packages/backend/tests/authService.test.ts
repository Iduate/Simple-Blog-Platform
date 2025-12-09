import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { registerUser, loginUser } from '../src/services/authService.js';
import { HttpError } from '../src/http/errors.js';

const userRepoMocks = vi.hoisted(() => ({
  findUserByEmail: vi.fn(),
  createUser: vi.fn(),
  listAuthorProfiles: vi.fn()
}));

const passwordMocks = vi.hoisted(() => ({
  hashPassword: vi.fn(),
  verifyPassword: vi.fn()
}));

const mockCreateToken = vi.hoisted(() => vi.fn());

vi.mock('../src/repositories/userRepository.js', () => userRepoMocks);
vi.mock('../src/utils/password.js', () => passwordMocks);
vi.mock('../src/utils/jwt.js', () => ({
  createToken: mockCreateToken
}));

const { findUserByEmail: mockFindUserByEmail, createUser: mockCreateUser } = userRepoMocks;
const { hashPassword: mockHashPassword, verifyPassword: mockVerifyPassword } = passwordMocks;

beforeEach(() => {
  vi.clearAllMocks();
  mockCreateToken.mockReturnValue({ token: 'token', expiresIn: '1d' });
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
      expect.objectContaining({ email: 'reader@example.com', passwordHash: 'hashed' })
    );
    expect(result.token).toBe('token');
    expect(result.profile.email).toBe('reader@example.com');
    expect(result.profile.role).toBe('READER');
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
