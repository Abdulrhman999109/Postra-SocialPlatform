export type PostDto = {
  id: number;
  content: string;
  authorId: string;
  username: string;
  craetedDate?: string; // كما هو بالكود
  createdDate?: string; // احتياطي لو صححتها لاحقًا
};

export type CreatePostDto = { content: string };

export type CommentDto = {
  id: number;
  content: string;
  authorId: string;
  postId: number;
  dateTime?: string;
};
export type AuthState = {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number; // ms epoch
};

export type CreateCommentDto = { content: string };

export type LoginResponse = {
  tokenType: "Bearer";
  accessToken: string;       
  refreshToken?: string;    
  expiresIn?: number;        
};
