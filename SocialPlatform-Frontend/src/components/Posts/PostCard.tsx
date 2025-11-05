import React from "react";
import ReactDOM from "react-dom";
import { Link, useNavigate, useLocation } from "react-router-dom";
import type { Post } from "../../models/post";
import { formatRelative } from "../../lib/time";
import { http } from "../../lib/http";
import { ENDPOINTS } from "../../config";
import { useAuth } from "../../context/AuthContext";
import { FaRegCommentDots } from "react-icons/fa";

const AVATAR_COLORS = [
  "bg-amber-500",
  "bg-indigo-600",
  "bg-pink-600",
  "bg-emerald-600",
  "bg-sky-600",
  "bg-purple-600",
  "bg-rose-600",
  "bg-orange-600",
  "bg-lime-600",
  "bg-teal-600",
];
function colorIndex(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % AVATAR_COLORS.length;
}
function firstInitial(name?: string | null) {
  if (!name) return "U";
  const m = name.match(/[A-Za-z\p{L}]/u);
  return (m ? m[0] : name.charAt(0) || "U").toUpperCase();
}

function likeCountPath(id: string | number) {
  const e: any = ENDPOINTS || {};
  return typeof e.likesCount === "function" ? e.likesCount(id) : `/api/Posts/${id}/LikesCount`;
}
function likeTogglePath(id: string | number) {
  const e: any = ENDPOINTS || {};
  return typeof e.likePost === "function" ? e.likePost(id) : `/api/Posts/${id}/Like`;
}
function isLikedPath(uid: string | number, postId: string | number) {
  const e: any = ENDPOINTS || {};
  return typeof e.isLiked === "function"
    ? e.isLiked(uid, postId)
    : `/api/Posts/is_Liked?currentUserId=${encodeURIComponent(String(uid))}&postId=${encodeURIComponent(String(postId))}`;
}
function deletePostPath(id: string | number) {
  const e: any = ENDPOINTS || {};
  return typeof e.deletePost === "function" ? e.deletePost(id) : `/api/Posts/deletePost/${id}`;
}

function KebabButton({
  onClick,
  disabled,
  ariaExpanded,
}: {
  onClick?: (e: React.MouseEvent) => void;
  disabled?: boolean;
  ariaExpanded?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center justify-center h-10 w-10 rounded-xl
                 bg-white/70 backdrop-blur ring-1 ring-slate-200 text-slate-600 hover:bg-white hover:shadow-sm
                 active:scale-[0.98] disabled:opacity-60
                 dark:bg-slate-900/60 dark:text-slate-200 dark:ring-white/10 dark:hover:bg-slate-900/80"
      aria-label="More"
      aria-haspopup="menu"
      aria-expanded={ariaExpanded}
      title="More"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <circle cx="5" cy="12" r="1.75" />
        <circle cx="12" cy="12" r="1.75" />
        <circle cx="19" cy="12" r="1.75" />
      </svg>
    </button>
  );
}

function ConfirmModal({
  open,
  title = "Delete post",
  message = "Are you sure you want to delete this post? This action cannot be undone.",
  confirmText = "Delete",
  cancelText = "Cancel",
  danger = true,
  busy = false,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  busy?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onEsc);
    };
  }, [open, onClose]);

  if (!open) return null;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[1000]" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]" />
      <div className="hidden md:flex absolute inset-0 items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
        <div
          role="alertdialog"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-desc"
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl
                     dark:border-white/10 dark:bg-slate-900"
        >
          <h3 id="confirm-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <p id="confirm-desc" className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p>
          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              onClick={onClose}
              disabled={busy}
              className="inline-flex items-center rounded-xl px-4 py-2 text-sm ring-1 ring-slate-200
                         hover:bg-slate-50 active:scale-[0.98] text-black
                         dark:ring-white/10 dark:text-slate-100 dark:hover:bg-white/5"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={busy}
              className={`${
                danger ? "bg-rose-600 hover:bg-rose-500" : "bg-cyan-600 hover:bg-cyan-500"
              } inline-flex items-center rounded-xl px-4 py-2 text-sm font-medium text-white active:scale-[0.98] disabled:opacity-60`}
            >
              {busy ? "Deleting…" : confirmText}
            </button>
          </div>
        </div>
      </div>
      <div className="md:hidden absolute inset-x-0 bottom-0 p-3" onClick={(e) => e.stopPropagation()}>
        <div
          role="alertdialog"
          aria-labelledby="confirm-title-m"
          aria-describedby="confirm-desc-m"
          className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl
                     dark:border-white/10 dark:bg-slate-900"
        >
          <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300/70 dark:bg-white/20" />
          <h3 id="confirm-title-m" className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <p id="confirm-desc-m" className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              onClick={onClose}
              disabled={busy}
              className="inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm ring-1 ring-slate-200
                         hover:bg-slate-50 active:scale-[0.98]
                         dark:ring-white/10 dark:text-slate-100 dark:hover:bg-white/5"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={busy}
              className={`${
                danger ? "bg-rose-600 hover:bg-rose-500" : "bg-cyan-600 hover:bg-cyan-500"
              } inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-medium text-white active:scale-[0.98] disabled:opacity-60`}
            >
              {busy ? "Deleting…" : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function PostCard({ post, onDeleted }: { post: Post; onDeleted?: (id: string | number) => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthed } = useAuth();

  const author = (post.username && post.username.trim()) || "User";
  const authorPath = post.authorId != null ? `/user/${post.authorId}` : undefined;
  const seed = String(post.authorId ?? author);
  const timeText = formatRelative(post.createdDate);

  const [likes, setLikes] = React.useState<number>(0);
  const [liked, setLiked] = React.useState<boolean>(false);
  const [busy, setBusy] = React.useState<boolean>(false);
  const [loadingFull, setLoadingFull] = React.useState<boolean>(true);

  const [menuOpen, setMenuOpen] = React.useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = React.useState<boolean>(false);
  const [deleting, setDeleting] = React.useState<boolean>(false);

  const isOwner = isAuthed && user?.id != null && post.authorId != null && String(user.id) === String(post.authorId);

  const menuRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (ev: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(ev.target as Node)) setMenuOpen(false);
    };
    const onEsc = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        setMenuOpen(false);
        setConfirmOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [menuOpen]);

  React.useEffect(() => {
    let alive = true;
    if (post.id == null) {
      setLoadingFull(false);
      return;
    }
    if (!isAuthed || !user?.id) {
      if (alive) {
        setLikes(0);
        setLiked(false);
        setLoadingFull(false);
      }
      return;
    }
    (async () => {
      try {
        const [likesRes, likedRes] = await Promise.all([
          http<any>("GET", likeCountPath(post.id)),
          http<any>("GET", isLikedPath(user.id as string, post.id)),
        ]);
        if (!alive) return;
        const count = likesRes?.LikesCount ?? likesRes?.likesCount ?? likesRes?.count ?? 0;
        setLikes(Number(count) || 0);
        const isLikedVal = likedRes?.IsLiked ?? likedRes?.isLiked ?? false;
        setLiked(Boolean(isLikedVal));
      } catch {
        if (!alive) return;
        setLikes(0);
        setLiked(false);
      } finally {
        if (alive) setLoadingFull(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [post.id, isAuthed, user?.id]);

  const toggleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (post.id == null || busy) return;
    if (!isAuthed || !user?.id) {
      navigate("/login");
      return;
    }
    try {
      setBusy(true);
      const res = await http<any>("POST", likeTogglePath(post.id));
      const nextLiked = res?.liked ?? res?.Liked;
      const nextCount = res?.likesCount ?? res?.LikesCount;
      if (typeof nextLiked === "boolean") setLiked(nextLiked);
      if (typeof nextCount === "number") setLikes(nextCount);
    } catch (err) {
      console.error("Like failed:", err);
    } finally {
      setBusy(false);
    }
  };

  const requestDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!isOwner || post.id == null) return;
    setMenuOpen(false);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!isOwner || post.id == null || deleting) return;
    try {
      setDeleting(true);
      await http("DELETE", deletePostPath(post.id));
      setConfirmOpen(false);
      onDeleted?.(post.id);
      if (location.pathname.startsWith(`/post/`)) {
        try {
          navigate(-1);
        } catch {
          navigate("/", { replace: true });
        }
      }
    } catch (err: any) {
      console.error("Delete failed:", err);
      setDeleting(false);
      alert(
        typeof err?.status === "number" && err.status === 403
          ? "You can only delete your own post."
          : typeof err?.status === "number" && err.status === 404
          ? "Post not found (maybe already deleted)."
          : "Failed to delete the post."
      );
    }
  };

  if (loadingFull) {
    return (
      <div
        className="
          animate-pulse rounded-2xl
          border border-slate-200/80 bg-white/70 backdrop-blur
          shadow-[0_8px_28px_rgba(2,132,199,0.08)]
          p-4 relative overflow-hidden
          dark:border-cyan-400/15 dark:bg-slate-900/60 dark:shadow-[0_8px_30px_rgba(2,132,199,0.12)]
        "
        aria-hidden
      >
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-cyan-500 opacity-70" />
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-white/10" />
          <div className="flex-1">
            <div className="h-3.5 w-32 bg-slate-200 rounded dark:bg-white/10" />
            <div className="mt-2 h-2.5 w-24 bg-slate-200 rounded dark:bg白/10" />
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-2.5 w-[88%] bg-slate-200 rounded dark:bg-white/10" />
          <div className="h-2.5 w-[72%] bg-slate-200 rounded dark:bg-white/10" />
          <div className="h-2.5 w-[60%] bg-slate-200 rounded dark:bg-white/10" />
        </div>
        <div className="mt-4 flex gap-2">
          <div className="h-8 w-20 bg-slate-200 rounded-xl dark:bg-white/10" />
          <div className="h-8 w-24 bg-slate-200 rounded-xl dark:bg-white/10" />
        </div>
      </div>
    );
  }

  return (
    <article
      className="
        group relative flex flex-col rounded-2xl
        border bg-white/90 backdrop-blur p-4 transition
        shadow-[0_8px_30px_rgba(2,132,199,0.10)] border-slate-200/80
        hover:shadow-[0_12px_46px_rgba(2,132,199,0.16)] hover:ring-1 hover:ring-cyan-400/50
        text-black
        dark:border-cyan-400/15 dark:bg-slate-900/70
        dark:shadow-[0_8px_30px_rgba(2,132,199,0.18)] dark:hover:shadow-[0_14px_60px_rgba(2,132,199,0.28)]
      "
      role="article"
    >
      {isOwner && (
        <div className="absolute top-2 right-2" ref={menuRef}>
          <KebabButton
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              setMenuOpen((x) => !x);
            }}
            ariaExpanded={menuOpen}
          />
          {menuOpen && (
            <div
              className="absolute right-0 mt-2 w-44 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl
                         dark:border-white/10 dark:bg-slate-900"
              role="menu"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={requestDelete}
                role="menuitem"
                className="w-full px-4 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50/70
                           dark:text-rose-300 dark:hover:bg-white/5"
              >
                Delete post
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex items-start gap-3 ">
        {authorPath ? (
          <Link
            to={authorPath}
            className={`
              shrink-0 inline-grid place-items-center h-10 w-10 rounded-full text-white
              ring-2 ring-white/50 shadow-sm ${AVATAR_COLORS[colorIndex(seed)]}
              dark:ring-white/10
            `}
            title={author}
            onClick={(e) => e.stopPropagation()}
          >
            {firstInitial(author)}
          </Link>
        ) : (
          <div
            className={`shrink-0 inline-grid place-items-center h-10 w-10 rounded-full text-white ring-2 ring-white/50 shadow-sm dark:ring-white/10 ${AVATAR_COLORS[colorIndex(
              seed
            )]}`}
          >
            {firstInitial(author)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm">
            {authorPath ? (
              <Link
                to={authorPath}
                className="
                  text-base font-semibold text-slate-900 truncate max-w-[18rem]
                  underline-offset-2 hover:underline dark:text-slate-100
                "
                onClick={(e) => e.stopPropagation()}
              >
                {author}
              </Link>
            ) : (
              <span className="text-base font-semibold text-slate-900 truncate max-w-[18rem] dark:text-slate-100">
                {author}
              </span>
            )}
            {timeText && (
              <>
                <span className="text-slate-400 dark:text-slate-600">•</span>
                <time className="text-xs text-slate-500 dark:text-slate-400" dateTime={post.createdDate || undefined}>
                  {timeText}
                </time>
              </>
            )}
          </div>
        </div>
      </div>

      <div
        className="mt-3 cursor-pointer"
        onClick={() => post.id != null && navigate(`/post/${post.id}`)}
        role="button"
        aria-label="Open post"
      >
        {post.content && (
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200">{post.content}</p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-white/10">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleLike}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm transition
                       bg-slate-50 text-slate-700 ring-1 ring-slate-200 hover:bg-white hover:shadow-sm active:scale-[0.99]
                       dark:bg-cyan-500/10 dark:text-cyan-100 dark:ring-cyan-400/25 dark:hover:bg-cyan-500/15"
            aria-label="Like"
            title={isAuthed ? "Like" : "Login to like"}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-5 w-5 transition-all ${busy ? "opacity-80" : ""}`}
              viewBox="0 0 24 24"
              fill={liked ? "red" : "none"}
              stroke={liked ? "red" : "currentColor"}
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.995 20.445c-.083-.045-.203-.112-.354-.197a23.07 23.07 0 01-4.024-2.684C4.685 15.502 3 13.17 3 10.5 3 7.524 5.357 5 8.25 5c1.582 0 3.023.757 3.995 1.948C13.727 5.757 15.168 5 16.75 5 19.643 5 22 7.524 22 10.5c0 2.67-1.685 5.002-4.617 7.064a23.07 23.07 0 01-4.024 2.684c-.151.085-.271.152-.354.197l-.005.003-.005-.003z"
              />
            </svg>
            {isAuthed && likes > 0 && <span>{likes}</span>}
            {!isAuthed && <span className="opacity-60">Like</span>}
          </button>
          <button
            onClick={() => post.id != null && navigate(`/post/${post.id}`)}
            className="inline-flex items-center justify-start gap-1.5 rounded-xl px-3 py-1.5 text-sm transition
               bg-slate-50 text-slate-700 ring-1 ring-slate-200 hover:bg-white hover:shadow-sm active:scale-[0.99]
               dark:bg-cyan-500/10 dark:text-slate-100 dark:ring-cyan-400/25 dark:hover:bg-white/10"
            aria-label="Comments"
            title="Comments"
          >
            <FaRegCommentDots className="h-5 w-5" />
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        busy={deleting}
        onClose={() => (!deleting ? setConfirmOpen(false) : null)}
        onConfirm={handleConfirmDelete}
        title="Delete this post?"
        message="This will permanently remove the post. You can't undo this action."
        confirmText="Delete"
        cancelText="Cancel"
        danger
      />
    </article>
  );
}
