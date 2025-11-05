export type Post = {
  id: string | number;
  content?: string | null;
  authorId?: string | number | null;
  username?: string | null;
  createdDate?: string | null; 
};

function shiftHoursIso(isoLike: any, hours: number): string | null {
  if (!isoLike) return null;
  const t = new Date(isoLike);
  if (isNaN(t.getTime())) return null;
  return new Date(t.getTime() - hours * 60 * 60 * 1000).toISOString();
}

export function normalizePost(raw: any): Post {
  if (!raw) {
    return { id: "?", content: "", authorId: null, username: null, createdDate: null };
  }

  const originalDate =
    raw.createdDate ??
    raw.CreatedDate ??
    raw.createdAt ??
    raw.CreatedAt ??
    raw.created_at ??
    raw.timestamp ??
    raw.Timestamp ??
    raw.craetedDate ?? 
    null;

  const createdDate = shiftHoursIso(originalDate, -3);

  return {
    id: raw.id ?? raw.Id ?? raw.ID ?? "?",
    content: raw.content ?? raw.Content ?? "",
    authorId:
      raw.authorId ??
      raw.AuthorId ??
      raw.userId ??
      raw.UserId ??
      raw.user?.id ??
      raw.user?.Id ??
      null,
    username:
      raw.username ??
      raw.userName ??
      raw.UserName ??
      raw.user?.userName ??
      raw.user?.UserName ??
      null,
    createdDate, 
  };
}
