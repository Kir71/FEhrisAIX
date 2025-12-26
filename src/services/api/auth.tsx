import { SessionTokenRequest, SessionTokenResponse } from '@/lib/stores/auth';
import { create } from 'apisauce';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getSessionToken = async (data: SessionTokenRequest) => {
  const response = await api.post<SessionTokenResponse>('/sso/session-token', data);
  return response;
};