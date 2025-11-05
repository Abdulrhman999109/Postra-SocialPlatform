import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { http } from "../lib/http";
import { useAuth } from "../context/AuthContext";
import { ENDPOINTS } from "../config";
import AppShell from "../Layout/AppShell";
import { IoNotificationsOutline } from "react-icons/io5";

const NOTIFS_API = ENDPOINTS.followNotifications;

function formatTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = d.toLocaleDateString([], {
    day: "2-digit",
    month: "short",
  });
  const time = d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${day} • ${time}`;
}

type RawNotif = {
  id: number;
  title: string;
  createdDate: string;
  user_Id: string;
};

function normalizeNotif(n: RawNotif) {
  return {
    id: n.id,
    title: n.title ?? "",
    createdDate: n.createdDate ?? "",
    userId: n.user_Id ?? "",
  };
}

const NotificationItem: React.FC<{
  notif: ReturnType<typeof normalizeNotif>;
}> = ({ notif }) => {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 30, mass: 0.6 }}
      className="
        relative flex gap-4 rounded-2xl px-4 py-4
        bg-white/70 ring-1 ring-slate-200
        dark:bg-white/[0.015] dark:ring-white/5
        hover:bg-white/90 dark:hover:bg-white/[0.035] transition
      "
    >
      <div className="flex flex-col items-center pt-1">
        <div className="h-2.5 w-2.5 rounded-full bg-cyan-500 shadow-[0_0_14px_rgba(34,211,238,0.65)]" />
        <div className="flex-1 w-px bg-slate-200/70 dark:bg-slate-600/30 mt-2" />
      </div>
      <div className="min-w-0 flex-1 text-left">
        <div className="text-sm text-slate-900 dark:text-slate-100 font-medium leading-relaxed break-words">
          {notif.title || "—"}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          {formatTime(notif.createdDate)}
        </div>
      </div>
    </motion.li>
  );
};

const NotificationSkeleton: React.FC = () => {
  return (
    <li
      className="
        flex gap-4 rounded-2xl px-4 py-4
        bg-white/60 ring-1 ring-slate-200 animate-pulse
        dark:bg-white/[0.02] dark:ring-white/5
      "
    >
      <div className="flex flex-col items-center">
        <div className="h-3 w-3 rounded-full bg-slate-400/60 dark:bg-slate-600/50" />
        <div className="flex-1 w-px bg-slate-200/50 dark:bg-slate-600/20 mt-2" />
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-3 w-3/4 rounded bg-slate-200/70 dark:bg-slate-500/20" />
        <div className="h-2 w-16 rounded bg-slate-200/50 dark:bg-slate-600/20" />
      </div>
    </li>
  );
};

const EmptyState: React.FC = () => {
  return (
    <div className="text-center py-14 text-slate-500 dark:text-slate-400">
      <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/[0.03] ring-1 ring-slate-200 dark:ring-white/10">
        <span className="text-xl text-slate-500 dark:text-slate-200">🔔</span>
      </div>
      <div className="mt-4 text-slate-800 dark:text-slate-200 font-semibold">
        You're all caught up
      </div>
      <div className="text-xs text-slate-500 dark:text-slate-500 mt-1">
        No notifications right now.
      </div>
    </div>
  );
};

const NotificationsPage: React.FC = () => {
  const { isAuthed } = useAuth();
  const [loading, setLoading] = React.useState(true);
  const [list, setList] = React.useState<ReturnType<typeof normalizeNotif>[]>([]);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let alive = true;
    if (!isAuthed) {
      setLoading(false);
      setList([]);
      return;
    }
    (async () => {
      setLoading(true);
      setError("");
      try {
        const raw = await http<RawNotif[]>("GET", NOTIFS_API);
        const norm = (raw || []).map(normalizeNotif);
        if (alive) setList(norm);
      } catch (e: any) {
        if (alive) setError(e?.message || "Failed to load notifications");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [isAuthed]);

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <div
          className="
            rounded-3xl
            bg-white/70 border border-slate-200 shadow-sm
            dark:bg-slate-900/80 dark:border-white/10 dark:backdrop-blur-xl
          "
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-5 border-b border-slate-200/70 dark:border-white/10">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-cyan-500/15 text-cyan-900 dark:text-cyan-500 grid place-items-center text-xl ring-1 ring-cyan-400/30">
                <IoNotificationsOutline />
              </div>
              <div>
                <div className="text-base font-semibold text-slate-900 dark:text-white leading-tight">
                  Notifications
                </div>

              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Total
              </span>
              <span className="rounded-lg bg-slate-900/5 text-slate-800 ring-1 ring-slate-200 px-2 py-1 text-[11px] font-semibold dark:bg-white/5 dark:text-slate-100 dark:ring-white/10">
                {list.length}
              </span>
            </div>
          </div>

          <div className="px-4 py-6 sm:px-6 sm:py-7">
            {error && (
              <div className="mb-4 rounded-2xl border border-rose-400/40 bg-rose-100/70 text-rose-800 text-xs p-3 dark:bg-rose-500/10 dark:border-rose-400/20 dark:text-rose-100">
                {error}
              </div>
            )}

            {loading ? (
              <ul className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <NotificationSkeleton key={i} />
                ))}
              </ul>
            ) : list.length === 0 ? (
              <EmptyState />
            ) : (
              <AnimatePresence initial={false}>
                <motion.ul layout className="space-y-4">
                  {list.map((notif) => (
                    <NotificationItem key={notif.id} notif={notif} />
                  ))}
                </motion.ul>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default NotificationsPage;
