import {
  createNewUser,
  deleteUserSpecific,
  getAllUsers,
  getUserDetailsSpecificId,
  updateUserDetails,
} from '@/services/api/user';
import { ApiResponse } from 'apisauce';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserProps {
  status: string;
  data: {
    users: Users[];
  };
}

interface Users {
  user_id: number;
  username: string;
  name: string;
  designation: string;
  email: string;
  role: string;
  location_code: string;
  is_active: boolean;
  birth_date: string;
  created_at: string;
  last_login: null;
}

// interface userDetails {
//   sso_user_id: number;
//   username: string;
//   first_name: string;
//   designation: string;
//   cost_centre: string;
//   is_active: boolean;
//   birth_date: string;
//   vinex_role: string;
//   location_code: string;
//   created_at: string;
//   last_login: null;
// }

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
  getFnUserDetails: (id: number) => Promise<void>;
  //getFnUserSpecificID: (id: number) => Promise<ApiResponse<any>>;
  getFnUserList: () => Promise<void>;
  putUpdateUserDetails: (a: object, id: number) => Promise<ApiResponse<any>>;
  postNewUser: (a: object) => Promise<ApiResponse<any>>;
  deleteUser: (id: number) => Promise<ApiResponse<any>>;
  getJwtUserProfile: (token: string | null) => void;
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
      getFnUserDetails: async (id: number) => {
        const response = await getUserDetailsSpecificId(id);
        if (response.ok) {
          const fullResponse = response.data as any;
          set(() => ({
            userDetails: fullResponse.data.user,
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

        // console.log('JWT payload', userProfileData);
        set({ userProfile: [userProfileData] });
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
