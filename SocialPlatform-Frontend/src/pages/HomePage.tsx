import React from "react";
import { useAuth } from "../context/AuthContext";
import { ENDPOINTS } from "../config";
import { http } from "../lib/http";
import PostsList from "../components/Posts/PostsList";
import { normalizePost } from "../models/post";
import { usePosts } from "../hooks/usePosts";
import AppShell from "../Layout/AppShell";

function HomeSkeleton() {
  return (
    <ul className="space-y-4" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <li
          key={i}
          className="rounded-2xl border border-slate-200/70 dark:border-cyan-400/10 bg-white/40 dark:bg-slate-900/40 p-4 animate-pulse"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-slate-200/80 dark:bg-white/10" />
            <div className="flex-1">
              <div className="h-3 w-40 bg-slate-200/80 dark:bg-white/10 rounded" />
              <div className="mt-2 h-2 w-24 bg-slate-200/70 dark:bg-white/10 rounded" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-2.5 w-[85%] bg-slate-200/70 dark:bg-white/10 rounded" />
            <div className="h-2.5 w-[70%] bg-slate-200/70 dark:bg-white/10 rounded" />
            <div className="h-2.5 w-[60%] bg-slate-200/70 dark:bg-white/10 rounded" />
          </div>
          <div className="mt-4 flex gap-2">
            <div className="h-7 w-16 bg-slate-200/70 dark:bg-white/10 rounded" />
            <div className="h-7 w-20 bg-slate-200/70 dark:bg-white/10 rounded" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Home(): JSX.Element {
  const { user } = useAuth();

  if (!user?.id) {
    return (
      <AppShell>
        <div className="mx-auto max-w-6xl py-8 sm:py-10">
          <section
            className="
              rounded-3xl
              border border-slate-200/70 dark:border-cyan-400/15
              bg-white/85 dark:bg-slate-900/85
              backdrop-blur
              px-6 py-8 sm:px-10 sm:py-10
              shadow-sm dark:shadow-[0_8px_30px_rgba(0,0,0,0.18)]
            "
          >
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Home
            </h1>
            <p className="mt-2 text-slate-500 dark:text-slate-300">
              Please log in to see posts from people you follow.
            </p>
            <div className="mt-6 h-px w-full bg-gradient-to-r from-cyan-400/40 via-fuchsia-400/40 to-cyan-400/40 dark:from-cyan-400/50 dark:via-fuchsia-500/50 dark:to-cyan-400/50" />
          </section>
        </div>
      </AppShell>
    );
  }

  const userId = String(user.id);

  const fetcher = React.useCallback(() => {
    return http<any[]>("GET", ENDPOINTS.followByUser(userId));
  }, [userId]);

  const { posts, loading, error } = usePosts(fetcher, {
    normalize: normalizePost,
    sort: "newest",
    hideMineId: userId,
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl py-8 sm:py-10">
        <section
          className="
            rounded-3xl
            border border-slate-200/70 dark:border-cyan-400/15
            bg-white/85 dark:bg-slate-900/85
            backdrop-blur
            px-6 py-8 sm:px-10 sm:py-10
            shadow-sm dark:shadow-[0_8px_30px_rgba(0,0,0,0.18)]
          "
          aria-label="Home header"
        >
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Home
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-300">
            Start following creators who inspire you to see their posts here
          </p>
          <div className="mt-6 h-px w-full bg-gradient-to-r from-cyan-400/40 via-fuchsia-400/40 to-cyan-400/40 dark:from-cyan-400/50 dark:via-fuchsia-500/50 dark:to-cyan-400/50" />
        </section>

        <section
          className="
            mt-6 rounded-3xl
            border border-slate-200/70 dark:border-cyan-400/15
            bg-white/85 dark:bg-slate-900/85
            backdrop-blur
            p-4 sm:p-6
            shadow-sm dark:shadow-[0_8px_30px_rgba(0,0,0,0.12)]
          "
          aria-label="Home posts list"
        >
          {!!error && (
            <div
              className="mb-4 rounded-2xl border border-rose-200/80 dark:border-rose-400/30 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-100 text-sm p-3"
              role="alert"
            >
              {error}
            </div>
          )}

          {loading ? (
            <HomeSkeleton />
          ) : posts.length === 0 ? (
            <div className="text-center py-10">
              <h3 className="text-slate-900 dark:text-slate-100 font-semibold">
                No posts yet
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                Follow more people to see their posts here.
              </p>
            </div>
          ) : (
            <PostsList posts={posts} className="space-y-4" />
          )}
        </section>
      </div>
    </AppShell>
  );
}
