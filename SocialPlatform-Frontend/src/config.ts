export const API_BASE: string =
  (import.meta as any)?.env?.VITE_API_BASE_URL 

export const IDENTITY_LOGIN_PATH = "/Identity/Account/Login";   
export const IDENTITY_LOGOUT_PATH = "/Identity/Account/Logout"; 

export type IdLike = string | number;

export interface Endpoints {
  posts: string;
  postById: (id: IdLike) => string;
  postsByUser: (id: IdLike) => string;
  createPost: string;
  followByUser: (id: IdLike) => string;
  register: string;
  profile: (id: IdLike) => string;
  updateProfile: (id: IdLike) => string;
  login: string;
  me: string;

  follow: (targetUserId: string) => string;
  unfollow: (targetUserId: string) => string;
  followers: (userId: string) => string;
  following: (userId: string) => string;
  followStatus: (userId: string, targetId: string) => string;
  followNotifications: string;
}

export const ENDPOINTS: Endpoints = {
  posts: "/api/Posts",
  postById: (id) => `/api/Posts/${id}`,
  createPost: "/api/Posts",
  postsByUser: (id) => `/api/Posts/PostByUser/${id}`,
  followByUser: (id) => `/api/Posts/PostUserFollowed/${id}`,
  register: "/api/Account/Regiter", 
  profile: (id) => `/api/Account/${encodeURIComponent(String(id))}/profile`,
  updateProfile: (id) => `/api/Account/UpdateProfile/${encodeURIComponent(String(id))}`,
  login: "/api/Account/login",
  me: "/api/Account/me",

  follow: (targetUserId) => `/api/Follow/${targetUserId}/follow`,           
  unfollow: (targetUserId) => `/api/Follow/${targetUserId}/follow`,         
  followers: (userId) => `/api/Follow/${userId}/followers`,                 
  following: (userId) => `/api/Follow/${userId}/following`,                 
  followStatus: (userId: string, targetId: string) =>
    `/api/Follow/status?userId=${encodeURIComponent(userId)}&targetId=${encodeURIComponent(targetId)}`,
  followNotifications: `/api/Follow/notifications`,                      
};

export const apiUrl = (path: string): string => `${API_BASE}${path}`;
