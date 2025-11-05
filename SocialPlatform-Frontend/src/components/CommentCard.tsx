import React from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { formatRelative } from "../lib/time";
import { http } from "../lib/http";
import { ENDPOINTS } from "../config";
import { useAuth } from "../context/AuthContext";
import { HiOutlineTrash } from "react-icons/hi2";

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

type Comment = {
  id: number | string;
  content: string;
  authorId?: string | number | null;
  username?: string | null;
  dateTime?: string | null;
};

function deleteCommentPath(id: string | number) {
  const e: any = ENDPOINTS || {};
  return typeof e.deleteComment === "function" ? e.deleteComment(id) : `/api/Comment/deleteComment/${id}`;
}

function ConfirmModal({
  open,
  busy,
  title = "Delete comment",
  message = "Are you sure you want to delete this comment?",
  confirmText = "Delete",
  cancelText = "Cancel",
  danger = true,
  onClose,
  onConfirm,
}: {
  open: boolean;
  busy?: boolean;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const modal = (
    <div
      className="fixed inset-0 z-[1000]"
      role="dialog"
      aria-modal="true"
      onClick={onClose} 
    >
      <div className="absolute inset-0 bg-slate-900/55 backdrop-blur-[2px]" />
      <div className="absolute inset-0 flex items-center justify-center p-3">
        <div
          onClick={(e) => e.stopPropagation()}
          className="
            w-[88%] max-w-[320px]
            rounded-2xl border border-white/10 bg-slate-900
            px-3 py-1.5 shadow-2xl
          "
        >
          <h3 className="text-[13px] font-semibold text-slate-100">{title}</h3>
          <p className="mt-1 text-[12px] text-slate-300 leading-snug">
            {message}
          </p>

          <div className="mt-2 flex items-center justify-end gap-2">
            <button
              onClick={onClose}
              disabled={busy}
              className="
                inline-flex items-center rounded-xl px-3 py-1 text-[12px]
                ring-1 ring-white/15 text-slate-100 hover:bg-white/5
                active:scale-[0.98]
              "
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={busy}
              className={`${
                danger ? "bg-rose-600 hover:bg-rose-500" : "bg-cyan-600 hover:bg-cyan-500"
              } inline-flex items-center rounded-xl px-3 py-1 text-[12px] font-medium text-white active:scale-[0.98] disabled:opacity-60`}
            >
              {busy ? "Deleting…" : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}

export default function CommentCard({
  comment,
  onDeleted,
}: {
  comment: Comment;
  onDeleted?: (id: string | number) => void;
}) {
  const { user, isAuthed } = useAuth();

  const name = (comment.username && comment.username.trim()) || "User";
  const uid = comment.authorId;
  const authorPath = uid != null ? `/user/${uid}` : undefined;

  const when = comment.dateTime || undefined;
  const timeText = when ? formatRelative(when) : "";

  const seed = String(uid ?? name);
  const bg = AVATAR_COLORS[colorIndex(seed)];

  const isOwner = isAuthed && user?.id != null && uid != null && String(user.id) === String(uid);

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const handleDelete = async () => {
    if (!isOwner || deleting) return;
    try {
      setDeleting(true);
      await http("DELETE", deleteCommentPath(comment.id));
      setConfirmOpen(false);
      onDeleted?.(comment.id);
    } catch (err: any) {
      setDeleting(false);
      alert(
        typeof err?.status === "number" && err.status === 404
          ? "Comment not found (maybe already deleted)."
          : "Failed to delete the comment."
      );
    }
  };

  return (
    <article
      className="
        group relative flex flex-col rounded-2xl
        border border-cyan-400/15
        bg-slate-100
        dark:bg-slate-900/75 backdrop-blur-xl
        shadow-[0_8px_30px_rgba(2,132,199,0.18)]
        p-4 transition hover:bg-gray-300
        dark:hover:bg-slate-900/85 hover:shadow-[0_12px_44px_rgba(2,132,199,0.25)]
      "
      role="article"
    >
      {isOwner && (
        <div className="absolute top-2 right-2">
          <button
            onClick={() => setConfirmOpen(true)}
            className="
              inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm
              text-black dark:text-slate-100 hover:bg-red-600 active:scale-[0.98]
            "
            title="Delete comment"
            aria-label="Delete comment"
          >
            <HiOutlineTrash className="size-4" />
          </button>
        </div>
      )}

      <div className="flex items-start gap-3">
        {authorPath ? (
          <Link
            to={authorPath}
            className={`
              shrink-0 inline-grid place-items-center h-10 w-10 rounded-full text-white
              ring-2 ring-white/10 ${bg}
            `}
            title={name}
          >
            {firstInitial(name)}
          </Link>
        ) : (
          <div
            className={`
              shrink-0 inline-grid place-items-center h-10 w-10 rounded-full text-white
              ring-2 ring-white/10 ${bg}
            `}
          >
            {firstInitial(name)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm">
            {authorPath ? (
              <Link
                to={authorPath}
                className="text-base font-semibold text-gray-900 dark:text-slate-100 underline-offset-2 hover:underline truncate max-w-[18rem]"
              >
                {name}
              </Link>
            ) : (
              <span className="text-base font-semibold text-slate-100 truncate max-w-[18rem]">{name}</span>
            )}
            {timeText && (
              <>
                <span className="text-slate-600">•</span>
                <time className="text-xs text-gray-700 dark:text-slate-400" dateTime={when}>
                  {timeText}
                </time>
              </>
            )}
          </div>
        </div>
      </div>

      {comment.content && (
        <div className="mt-3">
          <p className="text-sm text-gray-900 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">{comment.content}</p>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        busy={deleting}
        onClose={() => (!deleting ? setConfirmOpen(false) : null)}
        onConfirm={handleDelete}
        title="Delete this comment?"
        message="This will permanently remove the comment. You can't undo this action."
        confirmText="Delete"
        cancelText="Cancel"
        danger
      />
    </article>
  );
}
