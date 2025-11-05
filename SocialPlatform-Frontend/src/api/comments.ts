import { api } from "./client";
import type { CommentDto, CreateCommentDto } from "../types";

// مطابق تماماً لمسارك (مع القوس الختامي)
export async function listComments(postId: number) {
  const { data } = await api.get<CommentDto[]>(
    `/api/Comment/All/${postId})`
  );
  return data;
}

// مطابق لمسارك المطلق
export async function createComment(postId: number, body: CreateCommentDto) {
  const { data } = await api.post<CommentDto>(
    `/api/Post/${postId}/Comment`,
    body
  );
  return data;
}
