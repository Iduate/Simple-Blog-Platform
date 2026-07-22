import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createKycSession,
  verifyWebhookSignature,
  handleKycWebhook
} from '../src/services/deepidvService.js';
import { HttpError } from '../src/http/errors.js';

// Mock repository functions
const userRepoMocks = vi.hoisted(() => ({
  findUserById: vi.fn(),
  findUserByKycSessionId: vi.fn(),
  updateUserKyc: vi.fn()
}));

vi.mock('../src/repositories/userRepository.js', () => userRepoMocks);

const { findUserById: mockFindUserById, findUserByKycSessionId: mockFindUserByKycSessionId, updateUserKyc: mockUpdateUserKyc } = userRepoMocks;

beforeEach(() => {
  vi.clearAllMocks();
  process.env.MONGODB_URI = 'mongodb://localhost:27017';
  process.env.DATABASE_NAME = 'test-db';
  process.env.JWT_SECRET = 'test_jwt_secret_must_be_long_enough_12345';
  process.env.DEEPIDV_API_KEY = 'test_api_key_123';
  process.env.DEEPIDV_WEBHOOK_SECRET = 'test_webhook_secret_abc';
});

describe('DeepIDV KYC Service', () => {
  describe('verifyWebhookSignature', () => {
    it('returns true for matching signature', () => {
      expect(verifyWebhookSignature('test_webhook_secret_abc')).toBe(true);
    });

    it('returns false for mismatched signature', () => {
      expect(verifyWebhookSignature('wrong_signature')).toBe(false);
    });

    it('returns false for undefined signature', () => {
      expect(verifyWebhookSignature(undefined)).toBe(false);
    });
  });

  describe('createKycSession', () => {
    it('creates a verification session successfully', async () => {
      const mockFetchResponse = {
        ok: true,
        json: async () => ({
          id: 'test_session_id',
          session_url: 'https://app.deepidv.com/test_session_id'
        })
      };

      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockFetchResponse as Response);

      const result = await createKycSession('test_user_id', 'test@example.com', 'John Doe');

      expect(fetchSpy).toHaveBeenCalledWith(
        'https://api.deepidv.com/v1/sessions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'x-api-key': 'test_api_key_123'
          }),
          body: expect.stringContaining('"firstName":"John"')
        })
      );
      expect(result).toEqual({
        id: 'test_session_id',
        session_url: 'https://app.deepidv.com/test_session_id'
      });
    });

    it('throws HttpError when API returns an error', async () => {
      const mockFetchResponse = {
        ok: false,
        status: 400,
        text: async () => 'Invalid workflow ID'
      };

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(mockFetchResponse as Response);

      await expect(
        createKycSession('test_user_id', 'test@example.com', 'John Doe')
      ).rejects.toThrow(HttpError);
    });
  });

  describe('handleKycWebhook', () => {
    it('throws 401 on invalid signature', async () => {
      await expect(
        handleKycWebhook({}, 'wrong_signature')
      ).rejects.toThrow(HttpError);
    });

    it('throws 400 on invalid payload structure', async () => {
      await expect(
        handleKycWebhook({}, 'test_webhook_secret_abc')
      ).rejects.toThrow(HttpError);
    });

    it('updates user KYC status to VERIFIED when verified event is received', async () => {
      const payload = {
        type: 'session.status.verified',
        data: {
          id: 'test_session_id',
          external_id: 'test_user_id'
        }
      };

      const mockUser = {
        _id: new ObjectId('6566f1b19f7b4b3dd8e62b11'),
        email: 'test@example.com'
      };

      mockFindUserById.mockResolvedValue(mockUser);

      const result = await handleKycWebhook(payload, 'test_webhook_secret_abc');

      expect(mockFindUserById).toHaveBeenCalledWith('test_user_id');
      expect(mockUpdateUserKyc).toHaveBeenCalledWith('6566f1b19f7b4b3dd8e62b11', {
        kycStatus: 'VERIFIED'
      });
      expect(result).toEqual({ success: true });
    });

    it('updates user KYC status using fallback session ID lookup', async () => {
      const payload = {
        type: 'session.status.rejected',
        data: {
          id: 'test_session_id'
        }
      };

      const mockUser = {
        _id: new ObjectId('6566f1b19f7b4b3dd8e62b12'),
        email: 'test@example.com'
      };

      mockFindUserByKycSessionId.mockResolvedValue(mockUser);

      const result = await handleKycWebhook(payload, 'test_webhook_secret_abc');

      expect(mockFindUserByKycSessionId).toHaveBeenCalledWith('test_session_id');
      expect(mockUpdateUserKyc).toHaveBeenCalledWith('6566f1b19f7b4b3dd8e62b12', {
        kycStatus: 'REJECTED'
      });
      expect(result).toEqual({ success: true });
    });

    it('throws 404 when user is not found', async () => {
      const payload = {
        type: 'session.status.verified',
        data: {
          id: 'test_session_id',
          external_id: 'nonexistent_user_id'
        }
      };

      mockFindUserById.mockResolvedValue(null);
      mockFindUserByKycSessionId.mockResolvedValue(null);

      await expect(
        handleKycWebhook(payload, 'test_webhook_secret_abc')
      ).rejects.toThrow(HttpError);
    });
  });
});
