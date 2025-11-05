import { api } from "./client";
import type { PostDto, CreatePostDto } from "../types";

export async function listPosts() {
  const { data } = await api.get<PostDto[]>("/api/Posts");
  return data;
}

export async function getPost(id: number) {
  const { data } = await api.get<PostDto>(`/api/Posts/${id}`);
  return data;
}

export async function createPost(body: CreatePostDto) {
  const { data } = await api.post<PostDto>("/api/Posts", body);
  return data;
}

export async function toggleLike(postId: number) {
  const { data } = await api.post<{ liked: boolean; likesCount: number }>(
    `/api/Posts/${postId}/Like`
  );
  return data;
}
