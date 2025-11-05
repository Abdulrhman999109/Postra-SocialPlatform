import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as signalR from "@microsoft/signalr";
import { useAuth } from "../context/AuthContext";
import { http } from "../lib/http";
import { ENDPOINTS } from "../config";
import AppShell from "../Layout/AppShell";
import { useParams, useNavigate } from "react-router-dom";

const CHAT_API = {
  conversationsForUser: () => `/api/Conversation/ForUser`,
  conversationMessages: (id: number | string) =>
    `/api/Conversation?id=${id}&t=${Date.now()}`,
  createConversation: (userB: string) =>
    `/api/Conversation/${encodeURIComponent(userB)}`,
  sendMessage: () => "/api/Message",
  deleteMessage: (id: number | string) => `/api/Message?id=${id}`,
};

const AVATAR_COLORS = [
  "bg-emerald-600",
  "bg-sky-600",
  "bg-indigo-600",
  "bg-purple-600",
  "bg-rose-600",
  "bg-orange-600",
  "bg-pink-600",
  "bg-lime-600",
  "bg-teal-600",
  "bg-amber-500",
];

const SERVER_TIME_OFFSET_HOURS = 3;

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
function addHours(date: Date, h: number) {
  const d = new Date(date);
  d.setHours(d.getHours() + h);
  return d;
}
function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function formatTimestamp(iso?: string | null) {
  if (!iso) return "";
  const raw = new Date(iso);
  if (Number.isNaN(raw.getTime())) return "";
  const d = addHours(raw, SERVER_TIME_OFFSET_HOURS);
  const now = addHours(new Date(), SERVER_TIME_OFFSET_HOURS);
  const t = new Intl.DateTimeFormat([], {
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
  if (isSameDay(d, now)) return t;
  const date = new Intl.DateTimeFormat([], {
    day: "2-digit",
    month: "short",
  }).format(d);
  return `${date} • ${t}`;
}

export type ConversationDto = {
  id: number;
  user_aId?: string;
  userAId?: string;
  user_a_id?: string;
  user_bId?: string;
  userBId?: string;
  user_b_id?: string;
  last_Message?: string;
  lastMessage?: string;
  last_message?: string;
  createdAt?: string;
  CreatedAt?: string;
  updatedAt?: string;
  UpdatedAt?: string;
};

export type MessageDto = {
  id?: number;
  content?: string;
  createdAt?: string | null;
  CreatedAt?: string | null;
  sentAt?: string | null;
  SentAt?: string | null;
  timestamp?: string | null;
  time?: string | null;
  sender_Id?: string;
  sender_id?: string;
  senderId?: string;
  sender?: string;
  userId?: string;
  fromUserId?: string;
  senderUserId?: string;
  conversation_id?: number;
  conver_Id?: number;
};

export type NormalizedMessage = ReturnType<typeof normalizeMessage> & {
  temp?: boolean;
  deleting?: boolean;
};

function normalizeConversation(x: ConversationDto, meId: string) {
  const id = Number(x.id);
  const a = String(x.user_aId ?? x.userAId ?? x.user_a_id ?? "");
  const b = String(x.user_bId ?? x.userBId ?? x.user_b_id ?? "");
  const otherUserId = a === meId ? b : a;
  return {
    id,
    otherUserId,
    lastMessage: x.last_Message ?? x.lastMessage ?? x.last_message ?? "",
    updatedAt:
      x.updatedAt ?? x.UpdatedAt ?? x.createdAt ?? x.CreatedAt ?? undefined,
    meId,
  } as const;
}
function pickSenderId(x: MessageDto): string {
  return String(
    x.sender_Id ??
      x.sender_id ??
      x.senderId ??
      x.sender ??
      x.userId ??
      x.fromUserId ??
      x.senderUserId ??
      ""
  );
}
function pickServerIso(x: MessageDto): string | undefined {
  return (
    x.createdAt ||
    x.CreatedAt ||
    x.sentAt ||
    x.SentAt ||
    x.timestamp ||
    x.time ||
    undefined
  );
}
function normalizeMessage(x: MessageDto) {
  return {
    id: typeof x.id === "number" ? x.id : -Math.floor(Math.random() * 1e9),
    content: String(x.content ?? ""),
    createdAt: pickServerIso(x),
    senderId: pickSenderId(x),
    conversationId: Number(x.conversation_id ?? x.conver_Id ?? 0),
  } as const;
}
function sameUserId(a?: string | number | null, b?: string | number | null) {
  if (a == null || b == null) return false;
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

function useUserName(uid: string) {
  const [state, setState] = React.useState<{ name: string; loading: boolean }>(
    {
      name: "",
      loading: true,
    }
  );
  React.useEffect(() => {
    let alive = true;
    (async () => {
      if (!uid) {
        if (alive) setState({ name: "", loading: false });
        return;
      }
      try {
        const raw = await http<any>("GET", ENDPOINTS.profile(uid));
        const n = String(raw?.userName ?? raw?.UserName ?? raw?.name ?? "");
        if (alive) setState({ name: n, loading: false });
      } catch {
        if (alive) setState({ name: "", loading: false });
      }
    })();
    return () => {
      alive = false;
    };
  }, [uid]);
  return state;
}

function useAutosizeTextArea(
  ref: React.RefObject<HTMLTextAreaElement>,
  value: string,
  max = 160
) {
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    const next = Math.min(el.scrollHeight, max);
    el.style.height = next + "px";
  }, [ref, value, max]);
}

function mergeServerIntoClientMessages(
  serverMsgs: NormalizedMessage[],
  clientMsgs: NormalizedMessage[],
  deletedIds: Set<number>
): NormalizedMessage[] {
  const byId = new Map<number, NormalizedMessage>();
  for (const m of clientMsgs) {
    if (!deletedIds.has(m.id)) byId.set(m.id, m);
  }
  for (const s of serverMsgs) {
    if (!deletedIds.has(s.id)) byId.set(s.id, { ...s, temp: false });
  }
  const merged = Array.from(byId.values());
  merged.sort(
    (a, b) =>
      new Date(a.createdAt || 0).getTime() -
      new Date(b.createdAt || 0).getTime()
  );
  return merged;
}

const mergeConversationsHelper = (
  prevList: ReturnType<typeof normalizeConversation>[],
  incomingList: ReturnType<typeof normalizeConversation>[]
) => {
  const map = new Map<number, ReturnType<typeof normalizeConversation>>();
  prevList.forEach((old) => {
    map.set(old.id, old);
  });
  incomingList.forEach((nc) => {
    const old = map.get(nc.id);
    if (!old) {
      map.set(nc.id, nc);
      return;
    }
    const oldTime = new Date(old.updatedAt || 0).getTime();
    const newTime = new Date(nc.updatedAt || 0).getTime();
    let base = newTime > oldTime ? { ...old, ...nc } : { ...nc, ...old };
    const prevLast = (old.lastMessage ?? "").trim();
    const nextLast = (nc.lastMessage ?? "").trim();
    const prevHas = prevLast.length > 0;
    const nextHas = nextLast.length > 0;
    const serverIsOlder = newTime < oldTime;
    if (prevHas) {
      const keepPrev = !nextHas || serverIsOlder;
      if (keepPrev) {
        base.lastMessage = prevLast;
        base.updatedAt = old.updatedAt ?? base.updatedAt;
      }
    }
    if (!(base as any).otherUserId && (old as any).otherUserId) {
      (base as any).otherUserId = (old as any).otherUserId;
    }
    map.set(nc.id, base);
  });
  const merged = Array.from(map.values());
  merged.sort(
    (a, b) =>
      new Date(b.updatedAt || 0).getTime() -
      new Date(a.updatedAt || 0).getTime()
  );
  return merged;
};

const ConversationRow: React.FC<{
  convo: ReturnType<typeof normalizeConversation>;
  active: boolean;
  onPick: () => void;
  unreadCount?: number;
}> = ({ convo, active, onPick, unreadCount = 0 }) => {
  const { name, loading } = useUserName(convo.otherUserId || String(convo.id));
  const displayName = name;
  const seed = displayName || "user";
  const bg = AVATAR_COLORS[colorIndex(seed)];
  const initial = firstInitial(displayName || "U");

  return (
    <motion.li layout>
      <button
        onClick={onPick}
        className={[
          "w-full text-left px-3 py-3 rounded-2xl transition flex items-center gap-3",
          active
            ? "bg-cyan-500/10 ring-1 ring-cyan-400/40 shadow-[0_0_14px_rgba(34,211,238,0.35)]"
            : "hover:bg-slate-100/60 dark:hover:bg-white/5",
        ].join(" ")}
      >
        <div
          className={`h-10 w-10 rounded-2xl inline-grid place-items-center text-white ring-2 ring-white/10 ${bg}`}
        >
          {loading ? "…" : initial}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <div
              className={[
                "font-medium truncate text-sm",
                unreadCount > 0
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-950 dark:text-white",
              ].join(" ")}
            >
              {loading ? (
                <span className="inline-block h-3 w-24 bg-slate-200/60 dark:bg-white/10 rounded" />
              ) : (
                displayName
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full text-[10px] font-semibold bg-rose-500 text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
              <div className="text-[10px] text-slate-400 dark:text-slate-400">
                {formatTimestamp(convo.updatedAt)}
              </div>
            </div>
          </div>
          <div
            className={[
              "text-xs truncate",
              unreadCount > 0
                ? "text-slate-900 dark:text-slate-200 font-medium"
                : "text-slate-500 dark:text-slate-400",
            ].join(" ")}
          >
            {loading ? (
              <span className="inline-block h-2 w-36 bg-slate-200/40 dark:bg-white/5 rounded" />
            ) : (
              convo.lastMessage || "No messages yet"
            )}
          </div>
        </div>
      </button>
    </motion.li>
  );
};

const ActiveHeaderContent: React.FC<{
  convo: ReturnType<typeof normalizeConversation> | undefined;
}> = ({ convo }) => {
  const targetUid = convo?.otherUserId || "";
  const { name, loading } = useUserName(targetUid);
  const seed = name || "user";
  const bg = AVATAR_COLORS[colorIndex(seed)];
  const initial = firstInitial(name || "U");

  return (
    <div className="flex items-center gap-3">
      <div
        className={`relative h-11 w-11 rounded-2xl inline-grid place-items-center text-white ring-2 ring-white/10 ${bg}`}
      >
        {loading ? "…" : initial}
      </div>
      <div className="leading-tight">
        <div className="font-semibold text-slate-900 dark:text-slate-100 text-sm sm:text-base">
          {loading ? (
            <span className="inline-block h-3 w-28 bg-slate-200/60 dark:bg-white/10 rounded" />
          ) : (
            name
          )}
        </div>
      </div>
    </div>
  );
};

const ActionPopover: React.FC<{
  open: boolean;
  mine: boolean;
  onDelete: () => void;
  onClose: () => void;
}> = ({ open, mine, onDelete, onClose }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[250] flex items-center justify-center bg-black/30"
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        WebkitUserSelect: "none",
        userSelect: "none",
        WebkitTouchCallout: "none",
        touchAction: "none",
      }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="min-w-[150px] max-w-[200px] rounded-xl border border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-900/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {mine && (
          <button
            className="w-full text-left px-4 py-3 text-rose-600 dark:text-rose-200 text-sm hover:bg-rose-50 dark:hover:bg-rose-500/10"
            onClick={() => {
              onDelete();
              onClose();
            }}
          >
            Delete
          </button>
        )}

        <button
          className="block w-full text-center text-[11px] text-slate-500 dark:text-slate-400 py-2 hover:bg-slate-100/60 dark:hover:bg-white/5"
          onClick={onClose}
        >
          Cancel
        </button>
      </motion.div>
    </div>
  );
};

const MessageBubble: React.FC<{
  m: NormalizedMessage;
  meId: string;
  onAction: (m: NormalizedMessage) => void;
}> = ({ m, meId, onAction }) => {
  const mine = sameUserId(m.senderId, meId);

  const touchTimer = React.useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    if (touchTimer.current) clearTimeout(touchTimer.current);
    touchTimer.current = window.setTimeout(() => {
      onAction(m);
    }, 400);
  };
  const clearTouchTimer = () => {
    if (touchTimer.current) {
      clearTimeout(touchTimer.current);
      touchTimer.current = null;
    }
  };

  const onContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onAction(m);
  };

  return (
    <div
      className={`flex w-full ${mine ? "justify-end" : "justify-start"}`}
      onContextMenu={onContextMenu}
      onTouchStart={handleTouchStart}
      onTouchEnd={clearTouchTimer}
      onTouchCancel={clearTouchTimer}
    >
      <motion.div
        layout
        initial={{ y: 10, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: 420,
          damping: 30,
          mass: 0.7,
        }}
        title={
          m.createdAt
            ? addHours(
                new Date(m.createdAt),
                SERVER_TIME_OFFSET_HOURS
              ).toLocaleString()
            : ""
        }
        className={[
          "relative max-w-[88%] sm:max-w-[76%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow select-none",
          mine
            ? "bg-cyan-100 text-cyan-900 ring-1 ring-cyan-300/40 dark:bg-cyan-500/20 dark:text-cyan-100 dark:ring-cyan-400/40"
            : "bg-fuchsia-100 text-fuchsia-900 ring-1 ring-fuchsia-300/40 dark:bg-fuchsia-500/20 dark:text-fuchsia-100 dark:ring-fuchsia-400/40",
          m.temp ? "opacity-70" : "",
          m.deleting ? "opacity-50 grayscale pointer-events-none" : "",
        ].join(" ")}
        style={{
          WebkitUserSelect: "none",
          userSelect: "none",
          WebkitTouchCallout: "none",
          touchAction: "none",
        }}
      >
        <div className="whitespace-pre-wrap break-words pointer-events-none">
          {m.content}
        </div>
        <div className="mt-1 text-[10px] opacity-70 pointer-events-none">
          {m.temp ? "sending…" : formatTimestamp(m.createdAt)}
        </div>
      </motion.div>
    </div>
  );
};

const ConfirmModal: React.FC<{
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onContextMenu={(e) => e.preventDefault()}
      style={{
        WebkitUserSelect: "none",
        userSelect: "none",
        WebkitTouchCallout: "none",
        touchAction: "none",
      }}
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-sm rounded-3xl border border-cyan-200/70 dark:border-cyan-400/25 bg-white dark:bg-slate-900/95 shadow-[0_12px_38px_rgba(34,211,238,0.12)] dark:shadow-[0_12px_38px_rgba(34,211,238,0.25)]"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-cyan-100/60 dark:border-cyan-400/20">
          <div className="text-cyan-900 dark:text-cyan-200 font-semibold text-sm">
            Delete message?
          </div>
          <button
            onClick={onCancel}
            className="text-slate-500 dark:text-slate-300 hover:text-cyan-500 dark:hover:text-cyan-300 text-xl"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="p-5">
          <p className="text-slate-700 dark:text-slate-200 text-sm">
            This action cannot be undone.
          </p>
          <div className="mt-5 flex items-center justify-end gap-3">
            <button
              onClick={onCancel}
              className="rounded-xl px-4 py-2 text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="rounded-xl px-4 py-2 text-sm bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-500/25 dark:text-rose-100 dark:ring-1 dark:ring-rose-400/50 dark:hover:bg-rose-500/35"
            >
              Delete
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default function ChatPage(): JSX.Element {
  const { user, isAuthed } = useAuth();
  const meId = user?.id ? String(user.id) : "";
  const { otherUserId, conversationId } = useParams();
  const navigate = useNavigate();

  const hubRef = React.useRef<signalR.HubConnection | null>(null);
  const startedRef = React.useRef(false);
  const handlersAttachedRef = React.useRef(false);
  const joinedGroupsRef = React.useRef<Set<number>>(new Set());
  const activeIdRef = React.useRef<number | null>(null);
  const deletedIdsRef = React.useRef<Set<number>>(new Set());
  const [showSidebarMobile, setShowSidebarMobile] = React.useState(false);
  const [conversations, setConversations] = React.useState<
    ReturnType<typeof normalizeConversation>[]
  >([]);
  const [loadingConvos, setLoadingConvos] = React.useState<boolean>(true);
  const [convoError, setConvoError] = React.useState<string>("");
  const [activeId, setActiveId] = React.useState<number | null>(null);
  const [messages, setMessages] = React.useState<NormalizedMessage[]>([]);
  const [loadingMsgs, setLoadingMsgs] = React.useState<boolean>(false);
  const [msgError, setMsgError] = React.useState<string>("");
  const [input, setInput] = React.useState<string>("");
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const [sending, setSending] = React.useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [toDeleteId, setToDeleteId] = React.useState<number | null>(null);
  const [actionOpen, setActionOpen] = React.useState(false);
  const [actionTarget, setActionTarget] =
    React.useState<NormalizedMessage | null>(null);
  const paneRef = React.useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = React.useState(true);
  const [unread, setUnread] = React.useState<Record<number, number>>({});
  const sumUnread = React.useMemo(
    () => Object.values(unread).reduce((a, b) => a + b, 0),
    [unread]
  );

  React.useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  React.useEffect(() => {
    const base = "Postra";
    document.title = sumUnread > 0 ? `(${sumUnread}) ${base}` : base;
  }, [sumUnread]);

  const scrollToBottom = React.useCallback(() => {
    const el = paneRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    });
  }, []);
  React.useEffect(() => {
    const el = paneRef.current;
    if (!el) return;
    const onScroll = () => {
      const threshold = 72;
      const nearBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
      setAtBottom(nearBottom);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, []);
  React.useEffect(() => {
    if (atBottom) scrollToBottom();
  }, [messages.length, activeId, atBottom, scrollToBottom]);

  const firstConvosLoadedRef = React.useRef(false);
  const loadConvos = React.useCallback(async () => {
    if (!isAuthed) return;
    if (!firstConvosLoadedRef.current) setLoadingConvos(true);
    setConvoError("");
    try {
      const list = await http<any[]>("GET", CHAT_API.conversationsForUser());
      const norm = (list || []).map((x) =>
        normalizeConversation(x as ConversationDto, meId)
      );
      setConversations((prev) => {
        const merged = mergeConversationsHelper(prev, norm);
        if (!activeId && merged.length && !conversationId && !otherUserId) {
          setActiveId(merged[0].id);
        }
        return merged;
      });
    } catch (e: any) {
      setConvoError(e?.message || "Failed to load conversations");
    } finally {
      if (!firstConvosLoadedRef.current) {
        firstConvosLoadedRef.current = true;
        setLoadingConvos(false);
      }
    }
  }, [isAuthed, meId, activeId, conversationId, otherUserId]);

  const loadMessages = React.useCallback(
    async (id: number | null) => {
      if (!isAuthed || !id) return;
      setLoadingMsgs(true);
      setMsgError("");
      try {
        const list = await http<any[]>("GET", CHAT_API.conversationMessages(id));
        const serverSorted = (list || [])
          .map(normalizeMessage)
          .sort(
            (a, b) =>
              new Date(a.createdAt || 0).getTime() -
              new Date(b.createdAt || 0).getTime()
          );
        const merged = mergeServerIntoClientMessages(
          serverSorted as NormalizedMessage[],
          [],
          deletedIdsRef.current
        );
        setMessages(merged);
        const lastServer = merged[merged.length - 1];
        if (lastServer) {
          setConversations((cs) => {
            const updated = cs.map((c) => {
              if (c.id !== id) return c;
              return {
                ...c,
                lastMessage: lastServer.content,
                updatedAt: lastServer.createdAt,
              };
            });
            return mergeConversationsHelper(cs, updated);
          });
        }
        setUnread((u) => ({ ...u, [id]: 0 }));
      } catch (e: any) {
        setMsgError(e?.message || "Failed to load messages");
      } finally {
        setLoadingMsgs(false);
      }
    },
    [isAuthed]
  );

  const atBottomRef = React.useRef(true);
  React.useEffect(() => {
    atBottomRef.current = atBottom;
  }, [atBottom]);

  const refreshLocksRef = React.useRef<Map<number, number>>(new Map());
  const smartRefresh = React.useCallback(
    (cid: number) => {
      const now = Date.now();
      const last = refreshLocksRef.current.get(cid) || 0;
      if (now - last < 500) return;
      refreshLocksRef.current.set(cid, now);
      loadMessages(cid).then(() => {
        if (atBottomRef.current) requestAnimationFrame(scrollToBottom);
      });
    },
    [loadMessages, scrollToBottom]
  );

  React.useEffect(() => {
    loadConvos();
  }, [loadConvos]);

  React.useEffect(() => {
    if (conversationId) {
      const cid = Number(conversationId);
      if (!Number.isNaN(cid)) setActiveId(cid);
    }
  }, [conversationId]);

  React.useEffect(() => {
    if (!otherUserId || !isAuthed || !meId) return;
    const matchExisting = () => {
      const conv = conversations.find((c) =>
        sameUserId(c.otherUserId, String(otherUserId))
      );
      return conv?.id ?? null;
    };
    const ensureConversation = async () => {
      const found = matchExisting();
      if (found) {
        setActiveId(found);
        navigate(`/chats/c/${found}`, { replace: true });
        return;
      }
      try {
        const created = await http<any>(
          "POST",
          CHAT_API.createConversation(String(otherUserId))
        );
        const id = Number(created?.id);
        if (id > 0) {
          setActiveId(id);
          navigate(`/chats/c/${id}`, { replace: true });
          loadConvos();
        }
      } catch {}
    };
    ensureConversation();
  }, [otherUserId, conversations, isAuthed, meId, navigate, loadConvos]);

  React.useEffect(() => {
    if (!activeId) return;
    setMessages([]);
    loadMessages(activeId).then(() => {
      setTimeout(() => {
        scrollToBottom();
      }, 50);
    });
  }, [activeId, loadMessages, scrollToBottom]);

  React.useEffect(() => {
    if (!isAuthed || !meId) return;
    if (hubRef.current && startedRef.current) return;

    let conn = hubRef.current;
    if (!conn) {
      conn = new signalR.HubConnectionBuilder()
        .withUrl(`${import.meta.env.VITE_API_BASE_URL}/chatHub`, {
          accessTokenFactory: () => localStorage.getItem("token") ?? "",
        })
        .configureLogging(signalR.LogLevel.None)
        .withAutomaticReconnect()
        .build();
      hubRef.current = conn;
    }

    if (!handlersAttachedRef.current && conn) {
      conn.on("ReceiveMessage", (incomingDto: any) => {
        const real = normalizeMessage(incomingDto);
        if (deletedIdsRef.current.has(real.id)) return;

        const currentActive = activeIdRef.current;
        if (real.conversationId === currentActive) {
          setMessages((prev) => {
            const next = [...prev];
            const maybeTempIndex = next.findIndex(
              (m) =>
                m.temp &&
                m.content === real.content &&
                m.senderId === real.senderId &&
                m.conversationId === real.conversationId
            );
            if (maybeTempIndex !== -1) {
              next[maybeTempIndex] = { ...real, temp: false };
            } else {
              next.push({ ...real, temp: false });
            }
            const cleaned = next.filter((m) => !deletedIdsRef.current.has(m.id));
            cleaned.sort(
              (a, b) =>
                new Date(a.createdAt || 0).getTime() -
                new Date(b.createdAt || 0).getTime()
            );
            return cleaned;
          });
          setTimeout(() => scrollToBottom(), 30);
          setUnread((u) => ({ ...u, [real.conversationId]: 0 }));
        } else {
          setUnread((u) => ({
            ...u,
            [real.conversationId]: (u[real.conversationId] || 0) + 1,
          }));
        }

        setConversations((prev) => {
          const updated = prev.map((c) => {
            if (c.id !== real.conversationId) return c;
            return {
              ...c,
              lastMessage: real.content,
              updatedAt: real.createdAt,
            };
          });
          return mergeConversationsHelper(prev, updated);
        });
      });

      conn.on(
        "NotifyNewMessage",
        (payload: {
          conversationId: number;
          preview: string;
          at: string;
          fromUserId: string;
        }) => {
          const currentActive = activeIdRef.current;
          if (payload.conversationId === currentActive) {
            setUnread((u) => ({ ...u, [payload.conversationId]: 0 }));
            smartRefresh(payload.conversationId);
          } else {
            setUnread((u) => ({
              ...u,
              [payload.conversationId]: (u[payload.conversationId] || 0) + 1,
            }));
          }

          setConversations((prev) => {
            const updated = prev.map((c) => {
              if (c.id !== payload.conversationId) return c;
              return {
                ...c,
                lastMessage: payload.preview,
                updatedAt: payload.at,
              };
            });
            return mergeConversationsHelper(prev, updated);
          });
        }
      );

      conn.on(
        "MessageDeleted",
        (payload: { id: number; conver_Id: number }) => {
          const deletedId = payload.id;
          const convId = payload.conver_Id;
          deletedIdsRef.current.add(deletedId);
          const currentActive = activeIdRef.current;
          setMessages((prev) => {
            if (convId !== currentActive) return prev;
            const next = prev.filter((m) => m.id !== deletedId);
            const lastAfterDelete = next.at(-1);
            if (lastAfterDelete) {
              setConversations((prevConvos) => {
                const updated = prevConvos.map((c) => {
                  if (c.id !== convId) return c;
                  return {
                    ...c,
                    lastMessage: lastAfterDelete.content,
                    updatedAt: lastAfterDelete.createdAt,
                  };
                });
                return mergeConversationsHelper(prevConvos, updated);
              });
            } else {
              setConversations((prevConvos) => {
                const updated = prevConvos.map((c) => {
                  if (c.id !== convId) return c;
                  return { ...c, lastMessage: "", updatedAt: c.updatedAt };
                });
                return mergeConversationsHelper(prevConvos, updated);
              });
            }
            return next;
          });
        }
      );

      conn.onreconnected(() => {
        joinedGroupsRef.current.clear();
      });

      handlersAttachedRef.current = true;
    }

    if (conn && conn.state === signalR.HubConnectionState.Disconnected) {
      conn
        .start()
        .then(() => {
          startedRef.current = true;
        })
        .catch(() => {});
    }

    return () => {
      if (hubRef.current) {
        hubRef.current.stop().catch(() => {});
        hubRef.current = null;
        startedRef.current = false;
        handlersAttachedRef.current = false;
        joinedGroupsRef.current.clear();
      }
    };
  }, [isAuthed, meId, smartRefresh, scrollToBottom]);

  React.useEffect(() => {
    const conn = hubRef.current;
    if (
      !conn ||
      conn.state !== signalR.HubConnectionState.Connected ||
      conversations.length === 0
    )
      return;

    const toJoin: number[] = [];
    for (const c of conversations) {
      if (!joinedGroupsRef.current.has(c.id)) {
        toJoin.push(c.id);
      }
    }
    if (toJoin.length === 0) return;

    (async () => {
      for (const id of toJoin) {
        try {
          await conn.invoke("JoinConversation", String(id));
          joinedGroupsRef.current.add(id);
        } catch {}
      }
    })();
  }, [conversations]);

  React.useEffect(() => {
    const refetchIfNeeded = () => {
      if (!document.hidden && activeId) {
        loadMessages(activeId);
      }
    };
    window.addEventListener("focus", refetchIfNeeded);
    document.addEventListener("visibilitychange", refetchIfNeeded);
    return () => {
      window.removeEventListener("focus", refetchIfNeeded);
      document.removeEventListener("visibilitychange", refetchIfNeeded);
    };
  }, [activeId, loadMessages]);

  React.useEffect(() => {
    function handleResize() {
      if (window.innerWidth >= 768) {
        setShowSidebarMobile(false);
      }
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useAutosizeTextArea(inputRef, input, 180);

  const onSend = async () => {
    if (!input.trim() || !activeId || sending) return;
    const text = input.trim();
    setSending(true);
    const tempId = -Date.now();
    const nowIso = new Date().toISOString();
    const tempLocalMsg: NormalizedMessage = {
      id: tempId,
      content: text,
      createdAt: nowIso,
      senderId: meId,
      conversationId: activeId,
      temp: true,
    };
    setMessages((prev) => {
      const next = [...prev, tempLocalMsg];
      next.sort(
        (a, b) =>
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
      );
      return next;
    });
    setConversations((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== activeId) return c;
        return {
          ...c,
          lastMessage: text,
          updatedAt: nowIso,
        };
      });
      return mergeConversationsHelper(prev, updated);
    });
    setInput("");
    scrollToBottom();
    try {
      const created = await http<MessageDto>("POST", CHAT_API.sendMessage(), {
        conver_Id: activeId,
        content: text,
      });
      const real = normalizeMessage(created);
      setMessages((prev) => {
        const replaced = prev.map((m) =>
          m.id === tempId ? { ...real, temp: false } : m
        );
        const filtered = replaced.filter(
          (m) => !deletedIdsRef.current.has(m.id)
        );
        filtered.sort(
          (a, b) =>
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime()
        );
        return filtered;
      });
      setConversations((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== activeId) return c;
          return {
            ...c,
            lastMessage: real.content,
            updatedAt: real.createdAt,
          };
        });
        return mergeConversationsHelper(prev, updated);
      });
      setUnread((u) => ({ ...u, [activeId]: 0 }));
      scrollToBottom();
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setMsgError("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const requestDeleteMessage = (id: number) => {
    setToDeleteId(id);
    setConfirmOpen(true);
  };

  const onConfirmDelete = async () => {
    const id = toDeleteId;
    setConfirmOpen(false);
    setToDeleteId(null);
    if (!id) return;
    setMessages((prev) =>
      prev.map((x) => (x.id === id ? { ...x, deleting: true } : x))
    );
    try {
      await http("DELETE", CHAT_API.deleteMessage(id));
      deletedIdsRef.current.add(id);
      setMessages((prev) => {
        const next = prev.filter((x) => x.id !== id);
        const lastServer = next.at(-1);
        if (activeId) {
          if (lastServer) {
            setConversations((prevConvos) => {
              const updated = prevConvos.map((c) => {
                if (c.id !== activeId) return c;
                return {
                  ...c,
                  lastMessage: lastServer?.content || "",
                  updatedAt: lastServer?.createdAt,
                };
              });
              return mergeConversationsHelper(prevConvos, updated);
            });
          } else {
            setConversations((prevConvos) => {
              const updated = prevConvos.map((c) => {
                if (c.id !== activeId) return c;
                return { ...c, lastMessage: "" };
              });
              return mergeConversationsHelper(prevConvos, updated);
            });
          }
        }
        return next;
      });
    } catch {
      setMessages((prev) =>
        prev.map((x) => (x.id === id ? { ...x, deleting: false } : x))
      );
      setMsgError("Failed to delete message");
    }
  };

  const activeConvo = conversations.find((c) => c.id === activeId);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl py-4 sm:py-6">
        <section
          className="
            relative rounded-2xl border
            border-slate-200/70 dark:border-white/10
            bg-white/80 dark:bg-slate-900/90
            backdrop-blur
            shadow-sm dark:shadow-[0_10px_30px_rgba(0,0,0,0.25)]
          "
        >
          <div className="relative md:hidden flex items-center gap-3 px-4 py-3 border-b border-slate-200/70 dark:border-white/10 text-slate-900 dark:text-slate-100 bg-white/80 dark:bg-slate-900/80 backdrop-blur">
            <button
              onClick={() => setShowSidebarMobile(true)}
              className="shrink-0 rounded-xl bg-slate-100 dark:bg-white/10 ring-1 ring-slate-200/80 dark:ring-white/20 text-slate-700 dark:text-slate-200 text-xs px-2 py-1 leading-none"
              aria-label="Back"
            >
              ←
            </button>
            <ActiveHeaderContent convo={activeConvo} />
            <div className="flex-1" />
          </div>

          <div className="relative grid grid-cols-12">
            <aside className="hidden md:block col-span-4 border-r border-slate-200/70 dark:border-white/10 text-slate-900 dark:text-slate-100 bg-white/60 dark:bg-transparent">
              <div className="px-4 py-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Conversations
                </h2>
              </div>

              {convoError && (
                <div className="mx-4 mb-2 rounded-2xl border border-rose-200/50 dark:border-rose-400/20 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-200 p-2 text-xs">
                  {convoError}
                </div>
              )}

              <div className="max-h-[60vh] pt-3 overflow-y-auto px-2 pb-4">
                {loadingConvos ? (
                  <ul className="space-y-2 animate-pulse">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <li
                        key={i}
                        className="h-14 rounded-2xl bg-slate-200/50 dark:bg-white/5"
                      />
                    ))}
                  </ul>
                ) : (
                  <AnimatePresence initial={false}>
                    <motion.ul layout>
                      {conversations.length === 0 && (
                        <li className="px-4 py-8 text-center text-slate-400 text-sm">
                          No conversations yet.
                        </li>
                      )}
                      {conversations.map((c) => (
                        <ConversationRow
                          key={c.id}
                          convo={c}
                          active={c.id === activeId}
                          unreadCount={unread[c.id] || 0}
                          onPick={() => {
                            setActiveId(c.id);
                            setUnread((u) => ({ ...u, [c.id]: 0 }));
                            navigate(`/chats/c/${c.id}`, { replace: true });
                          }}
                        />
                      ))}
                    </motion.ul>
                  </AnimatePresence>
                )}
              </div>
            </aside>

            <main className="col-span-12 md:col-span-8 flex flex-col text-slate-900 dark:text-slate-100 h-[70vh] sm:h-[65vh] lg:h-[70vh]">
              <div className="hidden md:flex items-center gap-3 px-4 py-3 border-b border-slate-200/70 dark:border-white/10 bg-white/80 dark:bg-slate-900/90 backdrop-blur z-[5]">
                <ActiveHeaderContent convo={activeConvo} />
                <div className="flex-1" />
              </div>

              <div
                ref={paneRef}
                className="flex-1 overflow-y-auto bg-white/40 dark:bg-transparent"
                style={{ scrollBehavior: "smooth" }}
              >
                <div className="p-5 sm:p-6 space-y-3 pb-24">
                  {msgError && (
                    <div className="rounded-2xl border border-rose-200/80 dark:border-rose-400/20 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-200 p-2 text-xs">
                      {msgError}
                    </div>
                  )}

                  {loadingMsgs && messages.length === 0 ? (
                    <div className="space-y-3 animate-pulse">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-10 rounded-2xl ${
                            i % 2
                              ? "bg-cyan-100/60 ml-24 sm:ml-32 dark:bg-cyan-500/10"
                              : "bg-fuchsia-100/60 mr-24 sm:mr-32 dark:bg-fuchsia-500/10"
                          }`}
                        />
                      ))}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="h-full w-full grid place-items-center text-slate-400 text-sm">
                      No messages yet, say hi!
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {messages.map((m) => (
                        <MessageBubble
                          key={m.id}
                          m={m}
                          meId={meId}
                          onAction={(msg) => {
                            setActionTarget(msg);
                            setActionOpen(true);
                          }}
                        />
                      ))}
                    </AnimatePresence>
                  )}

                  {!atBottom && (
                    <div className="sticky bottom-4">
                      <button
                        onClick={() => {
                          scrollToBottom();
                          setAtBottom(true);
                        }}
                        className="mx-auto block rounded-full text-xs px-3 py-1 bg-slate-100/90 text-slate-700 ring-1 ring-slate-200 hover:bg-white dark:bg-white/10 dark:text-slate-200 dark:ring-white/15 dark:hover:bg-white/20"
                        aria-label="Scroll to bottom"
                      >
                        ⬇︎ New messages
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-200/70 dark:border-white/10 bg-white/90 dark:bg-slate-900/95 backdrop-blur-xl px-3 sm:px-4 py-3 sm:py-4 z-[5]">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        onSend();
                      }
                    }}
                    inputMode="text"
                    enterKeyHint="send"
                    placeholder={"Type a message…"}
                    disabled={!activeId}
                    rows={1}
                    className="flex-1 max-h-40 rounded-2xl bg-slate-100/80 dark:bg-white/5 px-3 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 ring-1 ring-slate-200/80 dark:ring-white/10 focus:ring-cyan-400/50 outline-none resize-none"
                    style={{
                      WebkitUserSelect: "text",
                      userSelect: "text",
                      WebkitTouchCallout: "default",
                      touchAction: "manipulation",
                    }}
                    onContextMenu={(e) => {
                      e.stopPropagation();
                    }}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                    }}
                  />
                  <button
                    onClick={onSend}
                    disabled={!activeId || sending || !input.trim()}
                    className="rounded-2xl px-3 sm:px-4 py-2 text-sm font-medium bg-cyan-500 text-white hover:bg-cyan-600 disabled:opacity-50 dark:bg-cyan-500/20 dark:text-cyan-100 dark:ring-1 dark:ring-cyan-400/40 dark:hover:bg-cyan-500/30"
                  >
                    {sending ? "Sending…" : "Send"}
                  </button>
                </div>
              </div>
            </main>
          </div>
        </section>

        <ActionPopover
          open={actionOpen && !!actionTarget}
          mine={!!actionTarget && sameUserId(actionTarget.senderId, meId)}
          onDelete={() => {
            if (actionTarget && sameUserId(actionTarget.senderId, meId)) {
              requestDeleteMessage(actionTarget.id);
            }
          }}
          onClose={() => {
            setActionOpen(false);
            setActionTarget(null);
          }}
        />

        <ConfirmModal
          open={confirmOpen}
          onCancel={() => {
            setConfirmOpen(false);
            setToDeleteId(null);
          }}
          onConfirm={onConfirmDelete}
        />
      </div>

      {showSidebarMobile && (
        <div
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm md:hidden flex"
          onContextMenu={(e) => e.preventDefault()}
          style={{
            WebkitUserSelect: "none",
            userSelect: "none",
            WebkitTouchCallout: "none",
            touchAction: "none",
          }}
        >
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.2 }}
            className="w-72 max-w-[80%] h-full bg-white dark:bg-slate-900/95 border-r border-slate-200/70 dark:border-white/10 flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-4 border-b border-slate-200/70 dark:border-white/10 text-slate-900 dark:text-slate-100">
              <div className="text-sm font-semibold">Conversations</div>
              <button
                onClick={() => setShowSidebarMobile(false)}
                className="text-slate-500 dark:text-slate-300 hover:text-cyan-500 dark:hover:text-cyan-300 text-xl leading-none px-2"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="flex-1 pt-2 overflow-y-auto px-3 pb-6">
              {loadingConvos ? (
                <ul className="space-y-2 animate-pulse">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <li
                      key={i}
                      className="h-14 rounded-2xl bg-slate-200/50 dark:bg-white/5"
                    />
                  ))}
                </ul>
              ) : (
                <motion.ul layout className="space-y-2">
                  {conversations.length === 0 ? (
                    <li className="px-2 py-8 text-center text-slate-400 text-xs">
                      No conversations yet.
                    </li>
                  ) : (
                    conversations.map((c) => (
                      <ConversationRow
                        key={c.id}
                        convo={c}
                        active={c.id === activeId}
                        unreadCount={unread[c.id] || 0}
                        onPick={() => {
                          setActiveId(c.id);
                          setUnread((u) => ({ ...u, [c.id]: 0 }));
                          navigate(`/chats/c/${c.id}`, { replace: true });
                          setShowSidebarMobile(false);
                        }}
                      />
                    ))
                  )}
                </motion.ul>
              )}
            </div>
          </motion.div>

          <div className="flex-1" onClick={() => setShowSidebarMobile(false)} />
        </div>
      )}
    </AppShell>
  );
}
