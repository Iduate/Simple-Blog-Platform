import { loadEnv } from '../config/env.js';
import { HttpError } from '../http/errors.js';
import type { KycStatus } from '../models/user.js';
import {
  findUserById,
  findUserByKycSessionId,
  updateUserKyc
} from '../repositories/userRepository.js';

export interface KycSessionResult {
  id: string;
  session_url: string;
}

export const createKycSession = async (
  userId: string,
  email: string,
  displayName: string
): Promise<KycSessionResult> => {
  const env = loadEnv();
  const apiKey = env.DEEPIDV_API_KEY;

  const [firstName = 'User', ...lastNameParts] = displayName.trim().split(/\s+/);
  const lastName = lastNameParts.join(' ') || 'Applicant';

  try {
    const response = await fetch('https://api.deepidv.com/v1/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey
      },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        externalId: userId,
        external_id: userId,
        workflowId: env.DEEPIDV_WORKFLOW_ID,
        sendEmailInvite: false,
        sendPhoneInvite: false
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('DeepIDV session creation failed:', errorText);
      throw new HttpError(response.status, `KYC session creation failed: ${errorText}`);
    }

    const data = (await response.json()) as { id?: string; session_url?: string };
    if (!data.id || !data.session_url) {
      throw new HttpError(500, 'Invalid response from KYC provider');
    }

    return {
      id: data.id,
      session_url: data.session_url
    };
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }
    console.error('DeepIDV request error:', error);
    throw new HttpError(500, 'Failed to connect to KYC provider');
  }
};

export const verifyWebhookSignature = (signature: string | undefined): boolean => {
  const env = loadEnv();
  if (!signature) {
    return false;
  }
  return signature === env.DEEPIDV_WEBHOOK_SECRET;
};

export interface KycWebhookPayload {
  type?: string;
  data?: {
    id?: string;
    external_id?: string;
    externalId?: string;
    status?: string;
  };
}

export const handleKycWebhook = async (
  payload: KycWebhookPayload,
  signature: string | undefined
): Promise<{ success: boolean }> => {
  if (!verifyWebhookSignature(signature)) {
    throw new HttpError(401, 'Invalid signature');
  }

  const { type, data } = payload || {};
  if (!data || !data.id) {
    throw new HttpError(400, 'Invalid webhook payload');
  }

  let kycStatus: KycStatus;
  switch (type) {
    case 'session.status.verified':
      kycStatus = 'VERIFIED';
      break;
    case 'session.status.rejected':
      kycStatus = 'REJECTED';
      break;
    case 'session.status.submitted':
      kycStatus = 'SUBMITTED';
      break;
    case 'session.created':
      kycStatus = 'PENDING';
      break;
    default:
      // Other events do not change status
      return { success: true };
  }

  const externalId = data.external_id || data.externalId;
  let user = null;

  if (externalId) {
    try {
      user = await findUserById(externalId);
    } catch (e) {
      // Ignore conversion or not found errors
    }
  }

  if (!user) {
    user = await findUserByKycSessionId(data.id);
  }

  if (!user) {
    throw new HttpError(404, 'User associated with KYC session not found');
  }

  await updateUserKyc(user._id!.toString(), { kycStatus });
  return { success: true };
};
