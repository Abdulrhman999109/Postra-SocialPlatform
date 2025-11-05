import React from "react";
import { Link, useLocation } from "react-router-dom";
import { http } from "../lib/http";
import { ENDPOINTS } from "../config";
import { useAuth } from "../context/AuthContext";
import PostsList from "../components/Posts/PostsList";
import { usePosts } from "../hooks/usePosts";
import { normalizePost } from "../models/post";
import AppShell from "../Layout/AppShell";
import { useLockBodyScroll } from "../hooks/useLockBodyScroll";

type Profile = {
  userName: string;
  email: string;
  description?: string | null;
};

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

function ColorAvatar({ seed, name }: { seed: string; name: string }) {
  const bg = AVATAR_COLORS[colorIndex(seed)];
  return (
    <div
      className={`h-16 w-16 lg:h-20 lg:w-20 rounded-full inline-grid place-items-center text-white text-xl lg:text-2xl font-bold ring-4 ring-white/20 ${bg} shadow-lg`}
      aria-label={name || "User"}
      title={name || "User"}
    >
      {firstInitial(name)}
    </div>
  );
}

function extractErrors(err: any): string[] {
  try {
    const msgs: string[] = [];
    const data = err?.data ?? err?.response?.data ?? err;
    if (typeof data === "string") msgs.push(data);
    if (data && typeof data === "object") {
      const idErrors = (data.errors ?? data.Errors) as any[] | undefined;
      if (Array.isArray(idErrors)) {
        idErrors.forEach((x) => {
          if (typeof x === "string") msgs.push(x);
          else if (x?.description) msgs.push(x.description);
          else if (x?.Description) msgs.push(x.Description);
          else if (x?.code) msgs.push(String(x.code));
          else if (x?.Code) msgs.push(String(x.Code));
        });
      }
      if (data.errors && typeof data.errors === "object" && !Array.isArray(data.errors)) {
        Object.values<any>(data.errors).forEach((arr) => {
          if (Array.isArray(arr)) arr.forEach((m) => msgs.push(String(m)));
        });
      }
      if (data.message) msgs.push(String(data.message));
      if (data.Message) msgs.push(String(data.Message));
    }
    if (err?.message && msgs.length === 0) msgs.push(String(err.message));
    return Array.from(new Set(msgs.filter(Boolean)));
  } catch {
    return ["Update failed"];
  }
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
    <button
      onClick={onClick}
      className="
        flex flex-col items-center min-w-[4.5rem] lg:min-w-[5.5rem] p-2
        rounded-xl
        hover:bg-slate-100
        focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60
        dark:hover:bg-white/5
      "
      title={label}
    >
      <span className="text-cyan-600 dark:text-cyan-300 text-lg lg:text-xl font-semibold leading-none">
        {count}
      </span>
      <span className="text-slate-500 dark:text-slate-300 text-[11px] lg:text-xs mt-1">
        {label}
      </span>
    </button>
  );
}

function Row({ u, onClose }: { u: UserMini; onClose: () => void }) {
  const seed = String(u.id ?? u.userName);
  const bg = AVATAR_COLORS[colorIndex(seed)];
  const initial = firstInitial(u.userName);
  return (
    <div className="flex items-center justify-between px-4 lg:px-5 py-3 hover:bg-slate-100 dark:hover:bg-white/5 transition">
      <Link
        to={`/user/${u.id}`}
        className="flex items-center gap-3 group min-w-0"
        onClick={onClose}
      >
        <div
          className={`h-10 w-10 lg:h-11 lg:w-11 rounded-full inline-grid place-items-center text-white ring-2 ring-white/10 ${bg}`}
        >
          {initial}
        </div>
        <div className="min-w-0">
          <div className="font-medium text-slate-900 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-200 transition truncate">
            {u.userName}
          </div>
          {u.email && (
            <div className="text-[11px] lg:text-xs text-slate-500 dark:text-slate-400 truncate">
              {u.email}
            </div>
          )}
        </div>
      </Link>
      <div className="ms-3 shrink-0 text-slate-400 group-hover:text-slate-300">
        ›
      </div>
    </div>
  );
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200 dark:bg-white/5 ${className}`} />;
}

type FollowModalProps = {
  open: boolean;
  onClose: () => void;
  followers: UserMini[];
  following: UserMini[];
  followersCount: number;
  followingCount: number;
  initialTab?: "followers" | "following";
};

function FollowModal({
  open,
  onClose,
  followers,
  following,
  followersCount,
  followingCount,
  initialTab = "followers",
}: FollowModalProps) {
  const [tab, setTab] = React.useState<"followers" | "following">(initialTab);
  const [q, setQ] = React.useState("");
  const [show, setShow] = React.useState(open);
  const [animateIn, setAnimateIn] = React.useState(false);
  useLockBodyScroll(show);

  React.useEffect(() => {
    if (open) {
      setShow(true);
      setTab(initialTab);
      setQ("");
      requestAnimationFrame(() => setAnimateIn(true));
    } else {
      setAnimateIn(false);
      const timeout = setTimeout(() => setShow(false), 200);
      return () => clearTimeout(timeout);
    }
  }, [open, initialTab]);

  React.useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [show, onClose]);

  if (!show) return null;
  const list = tab === "followers" ? followers : following;
  const count = tab === "followers" ? followersCount : followingCount;
  const filtered = q.trim()
    ? list.filter((u) => {
        const uname = (u.userName ?? "").toLowerCase();
        const email = (u.email ?? "").toLowerCase();
        const qq = q.trim().toLowerCase();
        return uname.includes(qq) || email.includes(qq);
      })
    : list;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      <div
        className={`absolute inset-0 bg-black/50 dark:bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${
          animateIn ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={`
          relative w-[min(90%,28rem)] sm:w-[28rem] rounded-2xl
          border border-slate-200/70 bg-white/90
          shadow-[0_24px_64px_rgba(15,23,42,0.15)]
          dark:border-cyan-400/20 dark:bg-slate-900/95 dark:shadow-[0_24px_64px_rgba(2,132,199,0.4)]
          flex flex-col transition-all duration-200
          ${animateIn ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-2"}
        `}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex flex-col border-b border-slate-200/70 dark:border-cyan-400/20 p-4 gap-3">
          <div className="flex items-center justify-between">
            <div className="text-slate-900 dark:text-cyan-200 font-semibold text-sm sm:text-base">
              Connections
            </div>
            <button
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:text-cyan-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-cyan-200 dark:hover:bg-white/5 text-sm font-medium"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <div className="flex items-center gap-2 bg-slate-100 rounded-xl p-1 dark:bg-white/5">
            <button
              onClick={() => setTab("followers")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium sm:text-sm ${
                tab === "followers"
                  ? "bg-white text-cyan-700 ring-1 ring-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-100"
                  : "text-slate-700 hover:text-cyan-700 dark:text-slate-200 dark:hover:text-cyan-100"
              }`}
            >
              Followers <span className="opacity-80">({followersCount})</span>
            </button>
            <button
              onClick={() => setTab("following")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium sm:text-sm ${
                tab === "following"
                  ? "bg-white text-cyan-700 ring-1 ring-cyan-400/30 dark:bg-cyan-500/20 dark:text-cyan-100"
                  : "text-slate-700 hover:text-cyan-700 dark:text-slate-200 dark:hover:text-cyan-100"
              }`}
            >
              Following <span className="opacity-80">({followingCount})</span>
            </button>
          </div>

          <div className="relative">
            <input
              value={q}
              onChange={(e) => setQ((e.target as HTMLInputElement).value)}
              placeholder={`Search ${tab === "followers" ? "followers" : "following"}…`}
              className="
                w-full rounded-xl border border-slate-200/70 bg-white/70 text-slate-900
                px-9 py-2 text-sm shadow
                focus:outline-none focus:ring-2 focus:ring-cyan-400/40
                dark:border-cyan-400/20 dark:bg-slate-900/60 dark:text-slate-100
              "
            />
            {q && (
              <button
                onClick={() => setQ("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="overflow-y-auto max-h-[60vh]">
          {filtered.length === 0 ? (
            <p className="text-center text-slate-500 dark:text-slate-400 py-10 text-sm">
              {q ? "No matching results" : tab === "followers" ? "No followers yet" : "Not following anyone yet"}
            </p>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-white/10">
              {filtered.map((u) => (
                <Row key={`${tab}-${u.id}`} u={u} onClose={onClose} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileEditorSlideOver({
  open,
  onClose,
  initial,
  userId,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  initial: Profile | null;
  userId: string | number;
  onSaved: (p: Profile) => void;
}) {
  const [form, setForm] = React.useState<Profile>({ userName: "", email: "", description: "" });
  const [saving, setSaving] = React.useState(false);
  const [errors, setErrors] = React.useState<string[]>([]);
  const [success, setSuccess] = React.useState<string>("");

  React.useEffect(() => {
    if (open && initial) {
      setForm({
        userName: initial.userName ?? "",
        email: initial.email ?? "",
        description: initial.description ?? "",
      });
      setErrors([]);
      setSuccess("");
    }
  }, [open, initial]);

  const MAX_DESC = 30;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors([]);
    setSuccess("");
    try {
      const payload = {
        UserName: form.userName?.trim() ?? "",
        Email: form.email?.trim() ?? "",
        Description: (form.description ?? "").slice(0, MAX_DESC),
      };
      await http("PUT", ENDPOINTS.updateProfile(userId), payload);
      onSaved({ userName: payload.UserName, email: payload.Email, description: payload.Description });
      try {
        const saved = localStorage.getItem("user");
        if (saved) {
          const u = JSON.parse(saved);
          if (u?.id === userId || String(u?.id) === String(userId)) {
            localStorage.setItem("user", JSON.stringify({ ...u, userName: payload.UserName, email: payload.Email }));
          }
        }
      } catch {}
      setSuccess("Profile updated successfully.");
      setTimeout(onClose, 500);
    } catch (e: any) {
      const list = extractErrors(e);
      setErrors(list.length ? list : ["Update failed"]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 ${open ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
        onClick={onClose}
      />
      <div
        className={`
          absolute right-0 top-0 h-full w-full max-w-md
          border-l border-slate-200/70 bg-white/95 backdrop-blur-xl
          shadow-[0_8px_30px_rgba(15,23,42,0.1)]
          transition-transform duration-300
          dark:border-cyan-400/20 dark:bg-slate-900/90 dark:shadow-[0_8px_30px_rgb(2,132,199,0.35)]
          ${open ? "translate-x-0" : "translate-x-full"}
        `}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-cyan-400/10 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900 dark:text-cyan-100">Edit profile</h3>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-slate-500 hover:bg-slate-100 dark:text-cyan-200 dark:hover:bg-white/5"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-4 pb-[env(safe-area-inset-bottom)]">
          {errors.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-400/30 dark:bg-rose-600/15">
              <ul className="list-disc ms-5 text-sm text-rose-600 dark:text-rose-200">
                {errors.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-sm text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-600/15 dark:text-emerald-200">
              {success}
            </div>
          )}

          <label className="block">
            <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">Username</span>
            <input
              className="
                mt-1 w-full rounded-xl border border-slate-200 bg-white text-slate-900
                px-3 py-2 text-sm shadow
                focus:outline-none focus:ring-2 focus:ring-cyan-400/50
                dark:border-cyan-400/20 dark:bg-slate-900/60 dark:text-slate-100
              "
              value={form.userName}
              onChange={(e) => setForm((f) => ({ ...f, userName: (e.target as HTMLInputElement).value }))}
              required
            />
          </label>

          <label className="block">
            <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">Email</span>
            <input
              type="email"
              className="
                mt-1 w-full rounded-xl border border-slate-200 bg-white text-slate-900
                px-3 py-2 text-sm shadow
                focus:outline-none focus:ring-2 focus:ring-cyan-400/50
                dark:border-cyan-400/20 dark:bg-slate-900/60 dark:text-slate-100
              "
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: (e.target as HTMLInputElement).value }))}
              required
            />
          </label>

          <label className="block">
            <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">Bio / Description</span>
            <textarea
              rows={5}
              maxLength={30}
              className="
                mt-1 w-full rounded-xl border border-slate-200 bg-white text-slate-900
                px-3 py-2 text-sm shadow
                focus:outline-none focus:ring-2 focus:ring-cyan-400/50
                dark:border-cyan-400/20 dark:bg-slate-900/60 dark:text-slate-100
              "
              value={form.description || ""}
              onChange={(e) => setForm((f) => ({ ...f, description: (e.target as HTMLTextAreaElement).value }))}
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 text-right">
              {(form.description?.length || 0)} / 30
            </p>
          </label>

          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="
                rounded-2xl px-4 py-2 text-sm font-medium
                text-white bg-cyan-500 hover:bg-cyan-400
                ring-1 ring-cyan-400/30 shadow
                disabled:opacity-60
                dark:text-cyan-100 dark:bg-cyan-500/20 dark:hover:bg-cyan-500/25 dark:shadow-[0_0_12px] dark:shadow-cyan-400/20
              "
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:bg-white/5 dark:hover:bg-white/10"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function UserProfilePage({ viewedUserId }: { viewedUserId?: string | number }) {
  const { user: me, isAuthed } = useAuth();
  const location = useLocation();

  React.useEffect(() => {
    const vp = document.querySelector('meta[name="viewport"]');
    if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1");
  }, []);

  const ownerId = React.useMemo(() => (me?.id as string | number | undefined), [me?.id]);
  const targetId = React.useMemo(() => (viewedUserId ?? ownerId) as string | number | undefined, [viewedUserId, ownerId]);
  const isOwner = Boolean(isAuthed && ownerId != null && targetId != null && ownerId === targetId);

  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [loadingProfile, setLoadingProfile] = React.useState(true);
  const [errorProfile, setErrorProfile] = React.useState("");

  const [openEditor, setOpenEditor] = React.useState(false);

  const [followers, setFollowers] = React.useState<UserMini[]>([]);
  const [followingList, setFollowingList] = React.useState<UserMini[]>([]);
  const [followersCount, setFollowersCount] = React.useState<number>(0);
  const [followingCount, setFollowingCount] = React.useState<number>(0);

  const [followModalOpen, setFollowModalOpen] = React.useState(false);
  const [followModalTab, setFollowModalTab] = React.useState<"followers" | "following">("followers");

  const [refreshKey, setRefreshKey] = React.useState(0);

  React.useEffect(() => {
    const h = (e: Event) => setRefreshKey((k) => k + 1);
    window.addEventListener("post:created", h as EventListener);
    return () => window.removeEventListener("post:created", h as EventListener);
  }, []);

  React.useEffect(() => {
    const st: any = location.state;
    if (st?.ts) {
      setRefreshKey((k) => k + 1);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      setLoadingProfile(true);
      setErrorProfile("");
      try {
        if (targetId == null) {
          if (alive) setErrorProfile("No user id provided");
          return;
        }
        const raw = await http<any>("GET", ENDPOINTS.profile(targetId));
        const data: Profile = {
          userName: raw?.userName ?? raw?.UserName ?? "",
          email: raw?.email ?? raw?.Email ?? "",
          description: raw?.description ?? raw?.Description ?? null,
        };
        if (!alive) return;
        setProfile(data);
        const [rawFollowers, rawFollowing] = await Promise.all([
          http<any[]>("GET", ENDPOINTS.followers(String(targetId))),
          http<any[]>("GET", ENDPOINTS.following(String(targetId))),
        ]);
        if (!alive) return;
        const f1 = (rawFollowers ?? []).map(normalizeUserMini);
        const f2 = (rawFollowing ?? []).map(normalizeUserMini);
        setFollowers(f1);
        setFollowingList(f2);
        setFollowersCount(f1.length);
        setFollowingCount(f2.length);
      } catch (e: any) {
        if (alive) setErrorProfile(e?.message || "Failed to load profile");
      } finally {
        if (alive) setLoadingProfile(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [targetId]);

  const hasTarget = targetId != null;
  const fetcher = React.useCallback(async () => {
    if (!hasTarget) return [];
    const raw = await http<any>("GET", ENDPOINTS.postsByUser(String(targetId)));
    const arr = Array.isArray(raw) ? raw : raw?.items ?? raw?.data ?? [];
    return Array.isArray(arr) ? arr : [];
  }, [hasTarget, targetId, refreshKey]);

  const { posts, loading, error } = usePosts(fetcher, { normalize: normalizePost, sort: "newest" });

  const avatarSeed = String(targetId ?? profile?.userName ?? "U");

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-3 lg:px-8 py-6 lg:py-8 overflow-x-hidden">
        <section
          className="
            relative overflow-hidden rounded-3xl
            border border-slate-200/70 bg-white/80 backdrop-blur
            shadow-[0_8px_30px_rgba(15,23,42,0.08)]
            dark:border-cyan-400/20 dark:bg-slate-900/80 dark:backdrop-blur-xl
            dark:shadow-[0_8px_30px_rgba(2,132,199,0.25)]
          "
        >
          <div className="pointer-events-none absolute inset-0 opacity-15 dark:opacity-20">
            <div className="absolute -inset-40 bg-gradient-to-br from-cyan-300/35 via-fuchsia-300/15 to-transparent blur-3xl dark:from-cyan-400/20 dark:via-fuchsia-400/10" />
          </div>

          <div className="relative p-5 lg:px-8 lg:py-8">
            <div className="flex flex-col lg:flex-row lg:items-start gap-4 lg:gap-6">
              <div className="flex items-center gap-4">
                <ColorAvatar seed={avatarSeed} name={profile?.userName || "?"} />
                <div className="lg:hidden min-w-0">
                  {loadingProfile ? (
                    <>
                      <Skeleton className="h-5 w-40" />
                      <div className="mt-2">
                        <Skeleton className="h-4 w-52" />
                      </div>
                    </>
                  ) : (
                    <>
                      <h1 className="text-xl font-semibold tracking-tight leading-tight text-slate-900 dark:text-slate-100 truncate">
                        {profile?.userName || "User"}
                      </h1>
                      <p className="mt-1 text-slate-500 dark:text-slate-300 text-sm truncate">
                        {profile?.email || ""}
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="hidden lg:block min-w-0 flex-1">
                {loadingProfile ? (
                  <>
                    <Skeleton className="h-6 w-64" />
                    <div className="mt-2">
                      <Skeleton className="h-4 w-72" />
                    </div>
                    <div className="mt-3">
                      <Skeleton className="h-4 w-96" />
                    </div>
                  </>
                ) : (
                  <>
                    <h1 className="text-3xl font-semibold tracking-tight leading-tight text-slate-900 dark:text-slate-100">
                      {profile?.userName || "User"}
                    </h1>
                    <p className="mt-1 text-slate-500 dark:text-slate-300 text-sm lg:text-base">
                      {profile?.email || ""}
                    </p>
                    {!!profile?.description && (
                      <p className="mt-3 text-slate-700 dark:text-slate-200/90 max-w-3xl break-words whitespace-pre-wrap">
                        {profile.description}
                      </p>
                    )}
                  </>
                )}
              </div>

              {!loadingProfile && !!profile?.description && (
                <div className="lg:hidden mt-3 px-2">
                  <p className="text-slate-700 dark:text-slate-200/90 break-words whitespace-pre-wrap">
                    {profile.description}
                  </p>
                </div>
              )}

              <div className="lg:ms-auto">
                <div className="grid grid-cols-2 lg:flex lg:items-center lg:gap-6 rounded-2xl lg:rounded-none">
                  <CountBadge
                    count={followersCount}
                    label="Followers"
                    onClick={() => {
                      setFollowModalTab("followers");
                      setFollowModalOpen(true);
                    }}
                  />
                  <CountBadge
                    count={followingCount}
                    label="Following"
                    onClick={() => {
                      setFollowModalTab("following");
                      setFollowModalOpen(true);
                    }}
                  />
                  {isOwner && (
                    <div className="col-span-2 lg:col-span-1 flex lg:block px-2 lg:px-0">
                      <button
                        onClick={() => setOpenEditor(true)}
                        className="
                          mt-2 lg:mt-0 w-full lg:w-auto rounded-2xl px-4 py-2 text-sm font-medium
                          text-white bg-cyan-500 hover:bg-cyan-400 shadow
                          dark:text-cyan-100 dark:bg-cyan-500/20 dark:hover:bg-cyan-500/25 dark:ring-1 dark:ring-cyan-400/30 dark:shadow-[0_0_12px] dark:shadow-cyan-400/20
                          transition
                        "
                      >
                        Edit profile
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-gradient-to-r from-cyan-200 via-fuchsia-200 to-cyan-200 dark:from-cyan-400/50 dark:via-fuchsia-500/50 dark:to-cyan-400/50" />
        </section>

        <section
          className="
            mt-6 lg:mt-8 rounded-2xl
            border border-slate-200/70 bg-white/85 backdrop-blur
            shadow-[0_8px_30px_rgba(15,23,42,0.05)]
            dark:border-cyan-400/20 dark:bg-slate-900/80 dark:backdrop-blur-xl
            dark:shadow-[0_8px_30px_rgba(2,132,199,0.15)]
          "
        >
          <div className="p-4 lg:p-5">
            {targetId == null ? (
              <p className="text-sm text-slate-500 dark:text-slate-300">no user selected</p>
            ) : loading ? (
              <p className="text-sm text-slate-500 dark:text-gray-400">loading…</p>
            ) : (
              <PostsList posts={posts} loading={false} error={error} className="space-y-3 lg:space-y-4" />
            )}
          </div>
        </section>

        {errorProfile && (
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-rose-100 text-rose-700 px-4 py-2 shadow-[0_8px_30px_rgba(225,29,72,0.15)] dark:bg-rose-600 dark:text-white dark:shadow-[0_8px_30px_rgba(225,29,72,0.35)]">
            {errorProfile}
          </div>
        )}

        <FollowModal
          open={followModalOpen}
          onClose={() => setFollowModalOpen(false)}
          followers={followers}
          following={followingList}
          followersCount={followersCount}
          followingCount={followingCount}
          initialTab={followModalTab}
        />

        {isOwner && targetId != null && openEditor && (
          <ProfileEditorSlideOver
            open={openEditor}
            onClose={() => setOpenEditor(false)}
            userId={targetId}
            initial={profile}
            onSaved={(p) => setProfile(p)}
          />
        )}
      </div>
    </AppShell>
  );
}
