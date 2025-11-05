import React from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ENDPOINTS } from "../config";
import { http } from "../lib/http";
import PostsList from "../components/Posts/PostsList";
import { useAuth } from "../context/AuthContext";
import AppShell from "../Layout/AppShell";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";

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

type UserMini = {
  id: string;
  userName: string;
  email?: string | null;
};

function normalizeUserMini(x: any): UserMini {
  return {
    id: String(x?.id ?? x?.Id ?? x?.userId ?? x?.UserId ?? ""),
    userName: String(x?.userName ?? x?.UserName ?? x?.name ?? "User"),
    email: x?.email ?? x?.Email ?? null,
  };
}

type FollowStatus = 0 | 1 | 2 | null;

const readStatus = (x: any): Exclude<FollowStatus, null> => {
  const v = typeof x === "number" ? x : x?.status;
  const n = Number(v);
  if (n === 1) return 1;
  if (n === 2) return 2;
  return 0;
};

async function fetchFollowStatus(userId: string, targetId: string) {
  const url = `${ENDPOINTS.followStatus(userId, targetId)}&t=${Date.now()}`;
  return await http<any>("GET", url);
}

function AnimatedModal({
  open,
  onClose,
  title,
  children,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const [show, setShow] = React.useState(open);
  const [animateIn, setAnimateIn] = React.useState(false);

  useLockBodyScroll(show);

  React.useEffect(() => {
    if (open) {
      setShow(true);
      requestAnimationFrame(() => {
        setAnimateIn(true);
      });
    } else {
      setAnimateIn(false);
      const t = setTimeout(() => {
        setShow(false);
      }, 200);
      return () => clearTimeout(t);
    }
  }, [open]);

  React.useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [show, onClose]);

  if (!show) return null;

  const widthClass =
    size === "sm"
      ? "w-[min(90%,20rem)] sm:w-[20rem]"
      : size === "lg"
      ? "w-[min(90%,42rem)] sm:w-[42rem]"
      : "w-[min(90%,28rem)] sm:w-[28rem]";

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      <div
        className={`absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${
          animateIn ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={[
          "relative flex flex-col max-h-[85vh] transition-all duration-200",
          animateIn
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-2",
          widthClass,
          "rounded-2xl bg-white border border-slate-200 shadow-[0_20px_60px_rgba(15,23,42,0.18)]",
          "dark:bg-slate-900/95 dark:border-cyan-400/20 dark:shadow-[0_24px_64px_rgba(2,132,199,0.4)]",
        ].join(" ")}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-cyan-400/20">
          <div className="text-slate-900 dark:text-cyan-200 font-semibold text-sm sm:text-base truncate">
            {title}
          </div>
          <button
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:text-cyan-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-cyan-200 dark:hover:bg-white/5 text-sm font-medium"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto max-h-[70vh]">{children}</div>
      </div>
    </div>
  );
}

function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title = "Unfollow user?",
  message = "Do you want to unfollow this user?",
  confirmText = "Yes, unfollow",
  cancelText = "Cancel",
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}) {
  return (
    <AnimatedModal open={open} onClose={onCancel} title={title} size="sm">
      <div className="p-5">
        <p className="text-slate-700 dark:text-slate-200 text-sm">{message}</p>
        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-xl px-4 py-2 text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="rounded-xl px-4 py-2 text-sm bg-rose-500 text-white hover:bg-rose-600 dark:bg-fuchsia-500/20 dark:text-fuchsia-200 dark:ring-1 dark:ring-fuchsia-400/50 dark:hover:bg-fuchsia-500/30"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </AnimatedModal>
  );
}

function CountBadge({
  count,
  label,
  onClick,
}: {
  count: number;
  label: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="flex flex-col items-center" title={label}>
      <span className="text-slate-900 dark:text-cyan-300 text-xl font-semibold leading-none">
        {count}
      </span>
      <span className="text-slate-500 dark:text-slate-300 text-xs mt-1">
        {label}
      </span>
    </button>
  );
}

function ListRow({
  u,
  myFollows,
  viewingMyself,
  toggleFollowInList,
  goToUser,
}: {
  u: UserMini;
  myFollows: Record<string, FollowStatus>;
  viewingMyself: boolean;
  toggleFollowInList: (targetId: string) => void;
  goToUser: (id: string) => void;
}) {
  const status = myFollows[u.id];
  const seed = String(u.id ?? u.userName);
  const bg = AVATAR_COLORS[colorIndex(seed)];
  const initial = firstInitial(u.userName);

  return (
    <div className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 dark:hover:bg-white/5 transition">
      <Link
        to={`/user/${u.id}`}
        onClick={(e) => {
          e.preventDefault();
          goToUser(u.id);
        }}
        className="flex items-center gap-3 group"
      >
        <div
          className={`h-10 w-10 rounded-full inline-grid place-items-center text-white ring-2 ring-white/60 dark:ring-white/10 ${bg}`}
        >
          {initial}
        </div>
        <div className="min-w-0">
          <div className="font-medium text-slate-900 group-hover:text-cyan-700 dark:text-slate-200 dark:group-hover:text-cyan-200 transition truncate">
            {u.userName}
          </div>
          {u.email && (
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {u.email}
            </div>
          )}
        </div>
      </Link>
      {!viewingMyself &&
        (status === null ? null : status === 2 ? null : (
          <button
            onClick={() => toggleFollowInList(u.id)}
            className={[
              "px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition shrink-0",
              status === 1
                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:hover:bg-emerald-500/30 dark:ring-1 dark:ring-emerald-400/50"
                : "bg-cyan-100 text-cyan-700 hover:bg-cyan-200 border border-cyan-200 dark:bg-fuchsia-500/20 dark:text-fuchsia-200 dark:hover:bg-fuchsia-500/30 dark:ring-1 dark:ring-fuchsia-400/50",
            ].join(" ")}
          >
            {status === 1 ? "Following" : "Follow"}
          </button>
        ))}
    </div>
  );
}

export default function UserPostsPage(): JSX.Element {
  const { userId } = useParams<{ userId: string }>();
  const { user, isAuthed } = useAuth();
  const navigate = useNavigate();

  const currentUserId = user?.id ? String(user.id) : null;
  const viewingMyself =
    isAuthed && currentUserId && userId && currentUserId === String(userId);

  const [userMeta, setUserMeta] = React.useState<{
    userName?: string;
    description?: string | null;
  } | null>(null);
  const [loadingMeta, setLoadingMeta] = React.useState(true);
  const [errorMeta, setErrorMeta] = React.useState("");

  const [ownerStatus, setOwnerStatus] = React.useState<FollowStatus>(null);
  const [followBusy, setFollowBusy] = React.useState<boolean>(false);

  const [followers, setFollowers] = React.useState<UserMini[]>([]);
  const [followingList, setFollowingList] = React.useState<UserMini[]>([]);

  const [followersCount, setFollowersCount] = React.useState<number>(0);
  const [followingCount, setFollowingCount] = React.useState<number>(0);

  const [openFollowers, setOpenFollowers] = React.useState(false);
  const [openFollowing, setOpenFollowing] = React.useState(false);

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmTargetId, setConfirmTargetId] = React.useState<string | null>(null);

  const [myFollows, setMyFollows] = React.useState<Record<string, FollowStatus>>({});

  const headerSeed = String(userId ?? userMeta?.userName ?? "U");
  const headerBg = AVATAR_COLORS[colorIndex(headerSeed)];
  const headerInitial = firstInitial(userMeta?.userName || String(userId ?? "U"));

  const meMini = React.useMemo(() => {
    if (!user) return null;
    return {
      id: String(user.id),
      userName:
        (user.userName && String(user.userName)) ||
        (user.email ? String(user.email).split("@")[0] : "Me"),
      email: user.email ?? null,
    } as UserMini;
  }, [user]);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (!userId) throw new Error("Missing user id.");
        setLoadingMeta(true);
        setErrorMeta("");
        setOwnerStatus(null);

        const raw = await http<any>("GET", ENDPOINTS.profile(userId));
        const meta = {
          userName: raw?.userName ?? raw?.UserName ?? "User",
          description: raw?.description ?? raw?.Description ?? null,
        };
        if (!alive) return;
        setUserMeta(meta);

        const [rawFollowers, rawFollowing] = await Promise.all([
          http<any[]>("GET", ENDPOINTS.followers(userId)),
          http<any[]>("GET", ENDPOINTS.following(userId)),
        ]);
        if (!alive) return;
        const f1 = (rawFollowers ?? []).map(normalizeUserMini);
        const f2 = (rawFollowing ?? []).map(normalizeUserMini);

        setFollowers(f1);
        setFollowingList(f2);
        setFollowersCount(f1.length);
        setFollowingCount(f2.length);

        if (isAuthed && currentUserId) {
          const st = await fetchFollowStatus(currentUserId, String(userId));
          if (!alive) return;
          setOwnerStatus(readStatus(st));
        } else {
          setOwnerStatus(null);
        }
      } catch (e: any) {
        if (alive) setErrorMeta(e?.message || "Failed to load user");
      } finally {
        if (alive) setLoadingMeta(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [userId, isAuthed, currentUserId]);

  const fetchStatusesFor = React.useCallback(
    async (list: UserMini[]) => {
      if (!isAuthed || !currentUserId) return {};
      const entries = await Promise.all(
        list.map(async (u) => {
          try {
            const r = await fetchFollowStatus(currentUserId, u.id);
            return [u.id, readStatus(r) as Exclude<FollowStatus, null>] as const;
          } catch {
            return [u.id, 0 as const] as const;
          }
        })
      );
      return Object.fromEntries(entries) as Record<string, Exclude<FollowStatus, null>>;
    },
    [currentUserId, isAuthed]
  );

  React.useEffect(() => {
    let alive = true;
    (async () => {
      if (!openFollowers) return;
      setMyFollows((m) => {
        const copy = { ...m };
        followers.forEach((u) => {
          if (!(u.id in copy)) copy[u.id] = null;
        });
        return copy;
      });
      const map = await fetchStatusesFor(followers);
      if (alive && Object.keys(map).length) {
        setMyFollows((m) => ({ ...m, ...map }));
      }
    })();
    return () => {
      alive = false;
    };
  }, [openFollowers, followers, fetchStatusesFor]);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      if (!openFollowing) return;
      setMyFollows((m) => {
        const copy = { ...m };
        followingList.forEach((u) => {
          if (!(u.id in copy)) copy[u.id] = null;
        });
        return copy;
      });
      const map = await fetchStatusesFor(followingList);
      if (alive && Object.keys(map).length) {
        setMyFollows((m) => ({ ...m, ...map }));
      }
    })();
    return () => {
      alive = false;
    };
  }, [openFollowing, followingList, fetchStatusesFor]);

  React.useEffect(() => {
    setOpenFollowers(false);
    setOpenFollowing(false);
  }, [userId]);

  const recheckOwnerStatus = React.useCallback(async () => {
    if (!currentUserId || !userId) return null;
    try {
      const st = await fetchFollowStatus(currentUserId, String(userId));
      const code = readStatus(st);
      setOwnerStatus(code);
      return code;
    } catch {
      return null;
    }
  }, [currentUserId, userId]);

  const onToggleOwnerFollow = async () => {
    if (!isAuthed) return navigate("/login");
    if (!userId || !currentUserId || followBusy) return;
    if (ownerStatus === null || ownerStatus === 2) return;

    setFollowBusy(true);
    const prev = ownerStatus;
    try {
      if (prev === 0) {
        await http("POST", ENDPOINTS.follow(String(userId)));
        const now = await recheckOwnerStatus();
        if (now === 1 && prev === 0) {
          setFollowersCount((c) => c + 1);
          if (meMini) {
            setFollowers((list) => {
              if (list.some((u) => u.id === meMini.id)) return list;
              return [meMini, ...list];
            });
          }
        }
      } else if (prev === 1) {
        setConfirmTargetId(String(userId));
        setConfirmOpen(true);
      }
    } finally {
      setFollowBusy(false);
    }
  };

  const confirmOwnerUnfollow = async () => {
    if (!userId || !currentUserId) return;
    setConfirmOpen(false);
    const prev = ownerStatus;
    try {
      await http("DELETE", ENDPOINTS.unfollow(String(userId)));
      const now = await recheckOwnerStatus();
      if (now === 0 && prev === 1) {
        setFollowersCount((c) => Math.max(0, c - 1));
        if (meMini) {
          setFollowers((list) => list.filter((u) => u.id !== meMini.id));
        }
      }
    } finally {
      setConfirmTargetId(null);
    }
  };

  const recheckListStatus = async (targetId: string) => {
    if (!currentUserId) return null;
    try {
      const st = await fetchFollowStatus(currentUserId, targetId);
      const code = readStatus(st);
      setMyFollows((m) => ({ ...m, [targetId]: code }));
      return code;
    } catch {
      return null;
    }
  };

  const toggleFollowInList = async (targetId: string) => {
    if (!isAuthed) return navigate("/login");
    const status = myFollows[targetId];
    if (status === null || status === 2) return;

    if (status === 0) {
      await http("POST", ENDPOINTS.follow(targetId));
      await recheckListStatus(targetId);
    } else if (status === 1) {
      setConfirmTargetId(targetId);
      setConfirmOpen(true);
    }
  };

  const confirmUnfollowFromList = async () => {
    const target = confirmTargetId;
    if (!target) return;
    setConfirmOpen(false);
    await http("DELETE", ENDPOINTS.unfollow(target));
    await recheckListStatus(target);
    setConfirmTargetId(null);
  };

  const goMessageUser = async () => {
    if (!isAuthed) {
      navigate("/login");
      return;
    }
    if (!userId) return;
    const otherId = String(userId);
    try {
      const res = await http<any>("POST", `/api/Conversation/${encodeURIComponent(otherId)}`);
      const cid = String(res?.id ?? res?.conversationId ?? "");
      if (cid) {
        navigate(`/chats/c/${encodeURIComponent(cid)}`);
        return;
      }
    } catch {}
    try {
      const list = await http<any[]>("GET", "/api/Conversation/ForUser");
      const me = currentUserId ? String(currentUserId) : "";
      const found = (list || []).find((c) => {
        const a = String(c?.userAId ?? c?.user_aId ?? c?.user_a_id ?? "");
        const b = String(c?.userBId ?? c?.user_bId ?? c?.user_b_id ?? "");
        return (a === me && b === otherId) || (b === me && a === otherId);
      });
      const cid2 = String(found?.id ?? found?.conversationId ?? "");
      if (cid2) {
        navigate(`/chats/c/${encodeURIComponent(cid2)}`);
        return;
      }
    } catch {}
    navigate(`/chats/u/${encodeURIComponent(otherId)}`);
  };

  const goToUser = (id: string) => {
    setOpenFollowers(false);
    setOpenFollowing(false);
    navigate(`/user/${id}`);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)] text-slate-900 dark:border-cyan-400/20 dark:bg-slate-900/85 dark:backdrop-blur-xl dark:shadow-[0_8px_30px_rgb(2,132,199,0.25)] dark:text-slate-100">
          <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(circle_at_top,_#06b6d4_0,_transparent_50%)] dark:opacity-25 dark:bg-gradient-to-br dark:from-cyan-400/25 dark:via-fuchsia-400/20 dark:to-transparent dark:blur-3xl" />
          <div className="relative px-6 py-8 sm:px-10 sm:py-12">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
              <div
                className={`h-20 w-20 rounded-full ${headerBg} ring-4 ring-white inline-grid place-items-center text-3xl font-bold text-white shadow-lg dark:ring-white/20`}
              >
                {headerInitial}
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-3xl font-semibold tracking-tight">
                  {userMeta?.userName || (loadingMeta ? "Loading…" : "User")}
                </h1>
                {userMeta?.description && (
                  <p className="mt-2 text-slate-500 max-w-2xl dark:text-slate-300">
                    {userMeta.description}
                  </p>
                )}
              </div>
              <div className="mt-4 sm:mt-0 flex items-center gap-5 flex-nowrap">
                <CountBadge
                  count={followersCount}
                  label="Followers"
                  onClick={() => setOpenFollowers(true)}
                />
                <CountBadge
                  count={followingCount}
                  label="Following"
                  onClick={() => setOpenFollowing(true)}
                />
                <div className="flex items-center gap-2 sm:gap-3 flex-nowrap">
                  {!viewingMyself &&
                    (ownerStatus === null
                      ? null
                      : ownerStatus === 2
                      ? null
                      : (
                        <button
                          onClick={onToggleOwnerFollow}
                          disabled={followBusy}
                          className={[
                            "rounded-xl px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium transition text-center shrink-0 inline-flex items-center justify-center",
                            ownerStatus === 1
                              ? "bg-emerald-100 text-emerald-700 border border-emerald-200 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:ring-1 dark:ring-emerald-400/50 dark:hover:bg-emerald-500/30"
                              : "bg-cyan-100 text-cyan-700 border border-cyan-200 hover:bg-cyan-200 dark:bg-fuchsia-500/20 dark:text-fuchsia-200 dark:ring-1 dark:ring-fuchsia-400/50 dark:hover:bg-fuchsia-500/30",
                          ].join(" ")}
                        >
                          {followBusy
                            ? "..."
                            : ownerStatus === 1
                            ? "Following"
                            : "Follow"}
                        </button>
                      ))}
                  {!viewingMyself && (
                    <button
                      onClick={goMessageUser}
                      className="rounded-xl px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 transition text-center shrink-0 inline-flex items-center justify-center dark:bg-cyan-500/20 dark:text-cyan-200 dark:ring-1 dark:ring-cyan-400/50 dark:hover:bg-cyan-500/30"
                    >
                      Message
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-6 h-px w-full bg-slate-100 dark:bg-transparent" />
          </div>
        </section>
        <section className="mt-8 rounded-3xl border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.03)] p-4 sm:p-6 dark:border-cyan-400/20 dark:bg-slate-900/80 dark:backdrop-blur-xl dark:shadow-[0_8px_30px_rgb(2,132,199,0.15)]">
          {errorMeta && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-700 p-3 text-sm mb-4 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200">
              {errorMeta}
            </div>
          )}
          {loadingMeta ? (
            <div className="animate-pulse space-y-3">
              <div className="h-4 w-1/3 bg-slate-100 rounded dark:bg-white/10"></div>
              <div className="h-24 bg-slate-50 rounded dark:bg-white/5"></div>
              <div className="h-24 bg-slate-50 rounded dark:bg-white/5"></div>
            </div>
          ) : (
            <PostsList userId={userId} className="space-y-4" />
          )}
        </section>
      </div>
      <AnimatedModal
        open={openFollowers}
        onClose={() => setOpenFollowers(false)}
        title="Followers"
        size="md"
      >
        {followers.length === 0 ? (
          <p className="text-center text-slate-500 py-8 text-sm dark:text-slate-400">
            No followers yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {followers.map((u) => (
              <ListRow
                key={u.id}
                u={u}
                myFollows={myFollows}
                viewingMyself={!!viewingMyself}
                toggleFollowInList={toggleFollowInList}
                goToUser={goToUser}
              />
            ))}
          </div>
        )}
      </AnimatedModal>
      <AnimatedModal
        open={openFollowing}
        onClose={() => setOpenFollowing(false)}
        title="Following"
        size="md"
      >
        {followingList.length === 0 ? (
          <p className="text-center text-slate-500 py-8 text-sm dark:text-slate-400">
            Not following anyone yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-white/10">
            {followingList.map((u) => (
              <ListRow
                key={u.id}
                u={u}
                myFollows={myFollows}
                viewingMyself={!!viewingMyself}
                toggleFollowInList={toggleFollowInList}
                goToUser={goToUser}
              />
            ))}
          </div>
        )}
      </AnimatedModal>
      <ConfirmDialog
        open={confirmOpen}
        onCancel={() => {
          setConfirmOpen(false);
          setConfirmTargetId(null);
        }}
        onConfirm={() => {
          if (confirmTargetId && userId && confirmTargetId === String(userId)) {
            confirmOwnerUnfollow();
          } else {
            confirmUnfollowFromList();
          }
        }}
      />
    </AppShell>
  );
}
