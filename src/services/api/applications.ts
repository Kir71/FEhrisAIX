import axios from 'axios';
import storage from '@/components/utils/storageUtils';

const domain = process.env.NEXT_PUBLIC_APP_URL;
const prodURLAuth = domain + 'sso/';

export async function getAccessTokenByApp(
  username: string,
  app: string,
  app_id: number,
  sso_user_id: string | number
) {
  const SSOToken = storage.getItem('sso_token');

  const axiosInstance = axios.create({
    baseURL: prodURLAuth,
    headers: {
      Authorization: `Bearer ${SSOToken}`,
      'Content-Type': 'application/json',
    },
  });

  try {
    const payload = Object.fromEntries(
      Object.entries({
        username: username,
        app: app,
        app_id: app_id,
        sso_user_id: String(sso_user_id),
        ssoToken: SSOToken,
      }).filter(([_, value]) => value !== undefined)
    );

    const url = 'access-token-by-app';
    const response = await axiosInstance.post(url, payload);

    return { status: 'ok', data: response.data };
  } catch (error: any) {
    return {
      status: 'error',
      errorMsg: error?.message || 'An unknown error occurred',
    };
  }
}

export async function getUserById(sso_user_id: number) {
  const SSOToken = storage.getItem('sso_token');

  const axiosInstance = axios.create({
    baseURL: prodURLAuth,
    headers: {
      Authorization: `Bearer ${SSOToken}`,
      'Content-Type': 'application/json',
    },
  });

  try {
    const url = `user/${sso_user_id}`;
    const response = await axiosInstance.get(url);

    return { status: 'ok', data: response.data };
  } catch (error: any) {
    return {
      status: 'error',
      errorMsg: error?.message || 'An unknown error occurred',
    };
  }
}
