import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

type FollowStatus = 0 | 1 | 2 | null;
type UserMini = {
  id: string;
  userName: string;
  email?: string | null;
  followStatus?: FollowStatus;
  isFollowed?: boolean; 
};

type Props = {
  title: string;
  users: UserMini[];
  open: boolean;
  onClose: () => void;
  onToggleFollow: (id: string, currentlyFollowing: boolean) => Promise<void>;
};

const AVATAR_COLORS = [
  "bg-amber-500","bg-indigo-600","bg-pink-600","bg-emerald-600","bg-sky-600",
  "bg-purple-600","bg-rose-600","bg-orange-600","bg-lime-600","bg-teal-600"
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

export default function FollowersModal({
  title,
  users,
  open,
  onClose,
  onToggleFollow,
}: Props): JSX.Element | null {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        ref={ref}
        className="relative w-full max-w-md sm:max-w-lg max-h-[80vh] overflow-y-auto rounded-2xl border border-cyan-400/20 bg-slate-900/95 shadow-[0_8px_30px_rgba(2,132,199,0.35)]"
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-slate-300 hover:text-cyan-300 text-2xl"
          aria-label="Close"
        >
          ×
        </button>

        <div className="px-6 py-5 border-b border-cyan-400/20 text-center">
          <h2 className="text-xl font-semibold text-cyan-200">{title}</h2>
        </div>

        <div className="divide-y divide-white/10">
          {users.length === 0 ? (
            <p className="text-center text-slate-400 py-8">No users found.</p>
          ) : (
            users.map((u) => {
              const status: FollowStatus =
                u.followStatus !== undefined
                  ? u.followStatus
                  : u.isFollowed !== undefined
                  ? (u.isFollowed ? 1 : 0)
                  : null;

              const showButton = status !== null && status !== 2;
              const isFollowing = status === 1;

              const seed = String(u.id ?? u.userName);
              const bg = AVATAR_COLORS[colorIndex(seed)];
              const initial = firstInitial(u.userName);

              return (
                <div
                  key={u.id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-white/5 transition"
                >
                  <Link
                    to={`/user/${u.id}`}
                    className="flex items-center gap-3 group"
                    onClick={onClose}
                  >
                    <div className={`h-10 w-10 rounded-full inline-grid place-items-center text-white ring-2 ring-white/10 ${bg}`}>
                      {initial}
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-slate-200 group-hover:text-cyan-200 transition truncate">
                        {u.userName}
                      </div>
                      {u.email && <div className="text-xs text-slate-400 truncate">{u.email}</div>}
                    </div>
                  </Link>

                  {showButton && (
                    <button
                      onClick={() => onToggleFollow(u.id, isFollowing)}
                      className={[
                        "px-4 py-1.5 rounded-xl text-sm font-medium transition",
                        isFollowing
                          ? "bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30 ring-1 ring-emerald-400/50"
                          : "bg-fuchsia-500/20 text-fuchsia-200 hover:bg-fuchsia-500/30 ring-1 ring-fuchsia-400/50",
                      ].join(" ")}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
