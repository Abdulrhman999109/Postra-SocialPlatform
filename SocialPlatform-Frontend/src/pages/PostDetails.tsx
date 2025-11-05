import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ENDPOINTS } from "../config";
import { http, HttpError } from "../lib/http";
import PostCard from "../components/Posts/PostCard";
import { Card, CardBody, CardHeader, ErrorBox } from "../components/Ui";
import AppShell from "../Layout/AppShell";
import CommentCard from "../components/CommentCard";

type Post = {
  id: number | string;
  title?: string | null;
  content?: string | null;
  authorId?: string | number | null;
  username?: string | null;
  createdDate?: string | null;
};

type RawComment = {
  id: number | string;
  content: string;
  authorId?: string | number | null;
  username?: string | null;
  userName?: string | null;
  dateTime?: string | null;
  createdDate?: string | null;
};

function normalizeComment(c: RawComment) {
  return {
    id: c.id,
    content: c.content ?? "",
    username: (c.username ?? c.userName ?? "").trim(),
    authorId: c.authorId ?? null,
    dateTime: c.dateTime ?? c.createdDate ?? null,
  };
}

export default function PostDetailsPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comments, setComments] = useState<Array<ReturnType<typeof normalizeComment>>>([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    if (!id) {
      setError("Missing post id.");
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const postData = await http<Post>("GET", ENDPOINTS.postById(id));
        setPost(postData);

        let commentsData: RawComment[] = [];
        try {
          commentsData = await http<RawComment[]>("GET", `/api/Comment/All/${id})`);
        } catch (err) {
          const h = err as HttpError;
          if (h?.status !== 404) {
            console.warn("Comments fetch failed:", (h && (h as any).message) || h);
          }
          commentsData = [];
        }

        const normalized = (commentsData ?? [])
          .map(normalizeComment)
          .sort((a, b) => {
            const ta = a.dateTime ? new Date(a.dateTime).getTime() : 0;
            const tb = b.dateTime ? new Date(b.dateTime).getTime() : 0;
            return tb - ta;
          });

        setComments(normalized);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Request failed";
        setError(msg);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleAddComment = async () => {
    if (!newComment.trim() || !id) return;
    try {
      const res = await http<RawComment>("POST", `/api/Post/${id}/Comment`, { content: newComment } as any);
      const added = normalizeComment(res);
      setComments(prev => [added, ...prev]);
      setNewComment("");
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentDeleted = (cid: string | number) => {
    setComments(prev => prev.filter(c => String(c.id) !== String(cid)));
  };

  const handlePostDeleted = () => {
    setPost(null);
    navigate("/", { replace: true });
  };

  return (
    <AppShell>
      <main className="min-h-[100vh]">
        <div className="mx-auto max-w-3xl px-4 py-6 space-y-6">
          <Card className="rounded-3xl bg-white/80 border border-slate-200 shadow-sm dark:bg-slate-900/80 dark:border-white/10">
            <CardBody className="pt-4">
              <ErrorBox error={error} />
              {loading ? (
                <p className="text-sm text-slate-500 dark:text-slate-300">Loading…</p>
              ) : post ? (
                <PostCard post={post as any} onDeleted={handlePostDeleted} />
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-300">Not found</p>
              )}
            </CardBody>
          </Card>

          <Card className="rounded-3xl bg-white/80 border border-slate-200 shadow-sm dark:bg-slate-900/80 dark:border-white/10">
            <CardHeader
              title="Comments"
              className="border-b border-slate-200/70 pb-3 dark:text-slate-100 dark:border-white/10"
            />
            <CardBody className="pt-4">
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="
                    flex-1 rounded-2xl
                    bg-white border border-slate-200
                    text-slate-900 placeholder:text-slate-400
                    px-3 py-2 text-sm
                    focus:outline-none focus:ring-2 focus:ring-cyan-400/70 focus:border-transparent
                    dark:bg-slate-950/40 dark:border-slate-700 dark:text-slate-100 dark:placeholder:text-slate-500
                  "
                />
                <button
                  onClick={handleAddComment}
                  className="
                    rounded-2xl bg-cyan-400 hover:bg-cyan-300
                    text-slate-950 text-sm font-medium
                    px-4 py-2 transition
                    dark:bg-cyan-500 dark:hover:bg-cyan-400 dark:text-slate-950
                  "
                >
                  Comment
                </button>
              </div>

              {comments.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">No comments yet.</p>
              ) : (
                <div className="space-y-3">
                  {comments.map((c) => (
                    <CommentCard
                      key={c.id}
                      comment={{
                        id: c.id,
                        content: c.content,
                        authorId: c.authorId ?? undefined,
                        username: c.username,
                        dateTime: c.dateTime ?? undefined,
                      }}
                      onDeleted={handleCommentDeleted}
                    />
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </main>
    </AppShell>
  );
}
