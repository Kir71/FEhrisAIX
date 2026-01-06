import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/lib/stores/global/user';
import { create } from 'apisauce';

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Logout user when receive 401 / error
api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    useAuthStore.getState().logout();
  }
});

export interface ReviewLeavePayload {
  action: 'APPROVED' | 'REJECTED';
  comments: string;
  leave_type_id?: number;
  hr_edit?: boolean;
  hr_edit_remarks?: string;
}

export interface CancelLeavePayload {
  reason: string;
}

export interface WithdrawLeavePayload {
  reason: string;
}

export const getSubordinateLeaveApplications = async (employeeId: number) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/hr/leave-applications/subordinate/${employeeId}`
  );
  return response;
};

export const approveLeaveApplication = async (
  leaveId: number,
  comments: string,
  hrEditData?: {
    leave_type_id: number;
    hr_edit_remarks: string;
  }
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const payload: ReviewLeavePayload = {
    action: 'APPROVED',
    comments,
    ...(hrEditData && {
      leave_type_id: hrEditData.leave_type_id,
      hr_edit: true,
      hr_edit_remarks: hrEditData.hr_edit_remarks,
    }),
  };
  const response = await api.put(
    `/hr/leave-applications/${leaveId}/review`,
    payload
  );
  return response;
};

export const rejectLeaveApplication = async (
  leaveId: number,
  comments: string
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const payload: ReviewLeavePayload = {
    action: 'REJECTED',
    comments,
  };
  const response = await api.put(
    `/hr/leave-applications/${leaveId}/review`,
    payload
  );
  return response;
};

export const withdrawLeaveApplication = async (
  leaveId: number,
  reason: string
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const payload: WithdrawLeavePayload = {
    reason,
  };
  const response = await api.put(
    `/hr/leave-applications/${leaveId}/withdraw`,
    payload
  );
  return response;
};

export const cancelLeaveApplication = async (
  leaveId: number,
  reason: string
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const payload: CancelLeavePayload = {
    reason,
  };
  const response = await api.put(
    `/hr/leave-applications/${leaveId}/cancel`,
    payload
  );
  return response;
};