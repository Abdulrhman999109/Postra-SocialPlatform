import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { http } from "../lib/http";
import { ENDPOINTS } from "../config";
import { useAuth } from "../context/AuthContext";
import AppShell from "../Layout/AppShell";
import { cache } from "../lib/cache";

const MAX_CONTENT = 2000;
const DRAFT_KEY = "draft:new-post";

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
    return ["Failed to submit"];
  }
}

function cx(...xs: Array<string | false | null | undefined>) {
  return xs.filter(Boolean).join(" ");
}

export default function NewPostPage(): JSX.Element {
  const navigate = useNavigate();
  const { isAuthed } = useAuth();

  const [content, setContent] = React.useState("");
  const [errors, setErrors] = React.useState<string[]>([]);
  const [successMsg, setSuccessMsg] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [showPreview, setShowPreview] = React.useState(false);
  const [touched, setTouched] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw);
        setContent(draft?.content ?? "");
      }
    } catch {}
  }, []);

  React.useEffect(() => {
    const id = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ content }));
      } catch {}
    }, 500);
    return () => clearTimeout(id);
  }, [content]);

  React.useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (touched && !successMsg && content) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [touched, successMsg, content]);

  const contentErr =
    content.trim().length === 0
      ? "Content is required"
      : content.length > MAX_CONTENT
      ? "Content too long"
      : "";

  const canSubmit = !submitting && isAuthed && !contentErr;

  const resetForm = () => {
    setContent("");
    setErrors([]);
    setSuccessMsg("");
    setTouched(false);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setErrors([]);
    setSuccessMsg("");

    if (!canSubmit) {
      const v: string[] = [];
      if (!isAuthed) v.push("Please login to create a post.");
      if (contentErr) v.push(contentErr);
      setErrors(v);
      return;
    }

    setSubmitting(true);
    try {
      const payload = { Content: content.trim() };
      const res = await http<any>("POST", ENDPOINTS.createPost, payload);
      setSuccessMsg("Post published successfully.");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      const newId = res?.id ?? res?.Id ?? res?.post?.id ?? null;

      try {
        cache.delPrefix("profile:");
        cache.delPrefix("posts:me");
        cache.delPrefix("userPosts:");
        cache.delPrefix("feed:");
      } catch {}

      try {
        window.dispatchEvent(new CustomEvent("post:created", { detail: { id: newId } }));
      } catch {}

      navigate("/profile", { replace: true, state: { justPostedId: newId, ts: Date.now() } });
    } catch (e: any) {
      const list = extractErrors(e);
      setErrors(list.length ? list : ["Failed to publish"]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl py-8 sm:py-10">
        <section
          className="
            rounded-3xl
            border border-slate-200/70 dark:border-cyan-400/15
            bg-white/85 dark:bg-slate-900/85
            backdrop-blur
            px-6 py-7 sm:px-10 sm:py-9
            shadow-sm dark:shadow-[0_8px_30px_rgba(0,0,0,0.18)]
            flex items-center justify-between gap-4
          "
          aria-label="New post header"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Create a new post
            </h1>
            <p className="mt-2 text-slate-500 dark:text-slate-300">
              What’s on your mind?
            </p>
          </div>
          <div className="hidden sm:flex">
            <span className="rounded-xl px-3 py-1 text-xs font-medium text-cyan-900 bg-cyan-100 ring-1 ring-cyan-200 dark:text-cyan-100 dark:bg-cyan-500/15 dark:ring-cyan-400/30">
              Draft autosave
            </span>
          </div>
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
          aria-label="New post form"
        >
          {errors.length > 0 && (
            <div className="mb-4 rounded-2xl border border-rose-200/80 dark:border-rose-400/30 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-100 p-3 text-sm">
              <ul className="list-disc ms-5 space-y-1">
                {errors.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {!!successMsg && (
            <div className="mb-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-400/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-100 p-3 text-sm">
              {successMsg}
            </div>
          )}

          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-slate-200">
                Content
              </label>
              <textarea
                rows={10}
                className={cx(
                  "mt-1 w-full rounded-2xl border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2",
                  "bg-white/70 text-slate-900 border-slate-200/80 focus:ring-cyan-300 focus:border-cyan-200",
                  "dark:bg-slate-900/50 dark:text-slate-100 dark:border-cyan-400/15 dark:focus:ring-cyan-400/60"
                )}
                value={content}
                onChange={(e) => {
                  setContent(e.currentTarget.value.slice(0, MAX_CONTENT));
                  setTouched(true);
                }}
                placeholder="Write your thoughts here..."
                maxLength={MAX_CONTENT}
                required
              />
              <div className="mt-1 text-xs text-slate-400 dark:text-slate-500 text-right">
                {content.length} / {MAX_CONTENT}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className="
                  rounded-2xl px-4 py-2 text-sm font-medium
                  text-cyan-900 bg-cyan-100 hover:bg-cyan-50
                  dark:text-cyan-100 dark:bg-cyan-500/15 dark:hover:bg-cyan-500/25
                  ring-1 ring-cyan-200/60 dark:ring-cyan-400/25
                "
              >
                {showPreview ? "Hide preview" : "Preview"}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="
                    rounded-2xl px-4 py-2 text-sm font-medium
                    text-slate-700 bg-slate-100 hover:bg-slate-50
                    dark:text-slate-100 dark:bg-white/5 dark:hover:bg-white/10
                  "
                >
                  Reset
                </button>

                {!isAuthed ? (
                  <Link
                    to="/login"
                    className="
                      rounded-2xl px-4 py-2 text-sm font-medium
                      text-slate-900 bg-cyan-300 hover:bg-cyan-200
                      shadow-sm
                    "
                  >
                    Login to publish
                  </Link>
                ) : (
                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className={cx(
                      "rounded-2xl px-4 py-2 text-sm font-medium",
                      "text-slate-900 bg-cyan-300 hover:bg-cyan-200 shadow-sm",
                      !canSubmit && "opacity-60 cursor-not-allowed"
                    )}
                  >
                    {submitting ? "Publishing…" : "Publish"}
                  </button>
                )}
              </div>
            </div>
          </form>

          {showPreview && (
            <div className="mt-6 rounded-2xl border border-slate-200/70 dark:border-white/5 bg-slate-50/60 dark:bg-white/5 p-4">
              <div className="text-xs text-slate-400 dark:text-slate-300 mb-2">
                Preview
              </div>
              <article className="prose max-w-none dark:prose-invert">
                <p className="whitespace-pre-wrap">
                  {content || "…"}
                </p>
              </article>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
