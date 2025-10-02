import {
  createNewUser,
  deleteUserSpecific,
  getAllUsers,
  getEmpSystemHrisAccessByUsername,
  updateUserDetails,
} from '@/services/api/user';
import type { ApiResponse } from 'apisauce';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserProps {
  status: string;
  data: {
    users: Users[];
  };
}

interface Users {
  company: number;
  employee_id: string;
  employee_no: string;
  employee_status: string;
  is_active: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  branch: boolean;
  branch_code: string;
  region: string;
  region_code: null;
}

type UserProfile = {
  userId: number;
  username: string;
};

interface AuthStore {
  userList: Users[];
  userProfile: UserProfile[] | null;
  userDetails: Users | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  getFnUserDetails: (username: string) => Promise<void>;
  //getFnUserSpecificID: (id: number) => Promise<ApiResponse<any>>;
  getFnUserList: () => Promise<void>;
  putUpdateUserDetails: (a: object, id: number) => Promise<ApiResponse<any>>;
  postNewUser: (a: object) => Promise<ApiResponse<any>>;
  deleteUser: (id: number) => Promise<ApiResponse<any>>;
  getJwtUserProfile: (token: string | null) => void;
  clearUserData: () => void;
}

const useAuthStore = create<AuthStore>()(
  persist(
    (set, get, store) => ({
      userList: [],
      userProfile: null,
      isLoggedIn: false,
      userDetails: null,
      login: async (email: string, password: string) => {
        if (email == 'admin@test.com') {
          const userProfileData: UserProfile = {
            userId: 1,
            username: '',
          };
          set({
            isLoggedIn: true,
            userProfile: [userProfileData],
          });
        } else if (email == 'valuer@test.com') {
          const userProfileData: UserProfile = {
            userId: 2,
            username: '',
          };
          set({
            isLoggedIn: true,
            userProfile: [userProfileData],
          });
        } else {
          set({ isLoggedIn: false, userProfile: null });
          return Promise.reject(new Error('Login failed'));
        }
      },
      getFnUserDetails: async (username: string) => {
        const response = await getEmpSystemHrisAccessByUsername(username);
        if (response.ok) {
          const fullResponse = response.data as any;
          set(() => ({
            userDetails: fullResponse.data.systemAccess,
          }));
        }
      },
      // getFnUserSpecificID: async (id: number) => {
      //   const response = await getUserDetailsSpecificId(id);
      //   console.log("getFnUserSpecificID",response)
      //   return response;
      // },
      getFnUserList: async () => {
        const response = await getAllUsers();
        if (response.ok) {
          const fullResponse = response.data as UserProps;

          set(() => ({
            userList: fullResponse.data.users,
          }));
        }
      },
      putUpdateUserDetails: async (a: object, id: number) => {
        const response = await updateUserDetails(a, id);
        return response;
      },
      postNewUser: async (a: object) => {
        const response = await createNewUser(a);
        return response;
      },
      deleteUser: async (id: number) => {
        const response = await deleteUserSpecific(id);
        return response;
      },
      getJwtUserProfile: (token: string | null) => {
        const parts = token
          ?.split('.')
          .map((part) =>
            Buffer.from(
              part.replace(/-/g, '+').replace(/_/g, '/'),
              'base64'
            ).toString()
          );
        const payload = parts ? JSON.parse(parts[1]) : null;

        const userProfileData: UserProfile = {
          userId: payload.userId,
          username: payload.username,
        };

        set({ userProfile: [userProfileData] });
      },
      clearUserData: () => {
        set({
          userProfile: null,
          userDetails: null,
          isLoggedIn: false,
        });
        store.persist.clearStorage();
      },
      logout: () => {
        set({ isLoggedIn: false, userProfile: null });
        store.persist.clearStorage();
      },
    }),
    {
      name: 'userLoginStatus',
    }
  )
);

export default useAuthStore;
