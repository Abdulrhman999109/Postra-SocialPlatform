import React, { useState, useMemo } from "react";
import { ENDPOINTS } from "../config";
import { http, HttpError } from "../lib/http";
import { Button, ErrorBox, SuccessBox, Input } from "../components/Ui";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import AppShell from "../Layout/AppShell";

type RegisterForm = {
  userName: string;
  email: string;
  password: string;
};

type RegisterResponse = {
  userName?: string;
  email?: string;
  [k: string]: unknown;
};

export default function RegisterPage(): JSX.Element {
  const [form, setForm] = useState<RegisterForm>({
    userName: "",
    email: "",
    password: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState<boolean>(false);

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [success, setSuccess] = useState<string>("");

  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");
    setErrorDetails([]);
    setSuccess("");

    if (!form.userName || !form.email || !form.password) {
      setErrorMessage("Please fill all required fields");
      return;
    }

    if (form.password !== confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        userName: form.userName,
        email: form.email,
        description: "",
        password: form.password,
        coniformPassword: confirmPassword, 
      };

      const result = await http<RegisterResponse>(
        "POST",
        ENDPOINTS.register,
        payload
      );

      setSuccess(
        `Registered: ${result?.userName || form.userName} (${result?.email || form.email})`
      );

      setForm({ userName: "", email: "", password: "" });
      setConfirmPassword("");
      navigate("/login", { replace: true });
    } catch (err: unknown) {
      const httpErr = err as HttpError | any;
      let fallbackMsg = "Registration failed";
      let details: string[] = [];

      if (httpErr && httpErr.data !== undefined) {
        const data = httpErr.data;

        if (typeof data === "string" && data.trim() !== "") {
          fallbackMsg = data;
        }

        if (data && typeof data === "object") {
          if (
            data.errors &&
            typeof data.errors === "object" &&
            !Array.isArray(data.errors)
          ) {
            const collected: string[] = [];
            for (const [, value] of Object.entries(data.errors)) {
              if (Array.isArray(value)) {
                for (const msg of value) {
                  if (typeof msg === "string") collected.push(msg);
                }
              }
            }
            if (collected.length > 0) details = collected;
          }

          if (Array.isArray((data as any).errors)) {
            const onlyStrings = (data as any).errors
              .filter((x: unknown): x is string => typeof x === "string")
              .map((x :unknown) => x);
            if (onlyStrings.length) details = onlyStrings;
          }

          if (
            typeof (data as any).message === "string" &&
            (data as any).message.trim() !== ""
          ) {
            fallbackMsg = (data as any).message;
          } else if (
            typeof (data as any).title === "string" &&
            (data as any).title.trim() !== ""
          ) {
            fallbackMsg = (data as any).title;
          }
        }
      }

      if (
        (!fallbackMsg || fallbackMsg === "Registration failed") &&
        httpErr &&
        typeof httpErr.message === "string" &&
        httpErr.message.trim() !== ""
      ) {
        fallbackMsg = httpErr.message;
      }

      setErrorMessage(fallbackMsg);
      setErrorDetails(details);
    } finally {
      setLoading(false);
    }
  };

  const combinedErrorText = useMemo(() => {
    if (!errorMessage && errorDetails.length === 0) return "";
    if (errorDetails.length === 0) return errorMessage;

    const lines = errorDetails.map((d) => `* ${d}`).join("\n");
    return lines;
  }, [errorMessage, errorDetails]);

  return (
    <AppShell>
      <main className="relative min-h-[100svh] overflow-hidden bg-slate-950 text-slate-100">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="pointer-events-none absolute -top-40 -left-36 h-[36rem] w-[36rem] rounded-full bg-gradient-to-br from-cyan-400/30 via-fuchsia-400/20 to-transparent blur-3xl" />
        <div className="pointer-events-none absolute -bottom-56 -right-40 h-[42rem] w-[42rem] rounded-full bg-gradient-to-br from-fuchsia-400/25 via-cyan-400/20 to-transparent blur-3xl" />

        <div className="relative z-10 flex min-h-[100svh] items-center justify-center px-4">
          <div className="w-full max-w-md rounded-3xl border border-cyan-400/20 bg-slate-900/80 backdrop-blur-xl shadow-[0_30px_120px_rgba(99,102,241,0.25)] p-6 sm:p-8 animate-[popIn_.6s_ease-out_both]">
            <div className="group mb-6 flex items-center gap-2">
              <span className="inline-grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-400/10 to-fuchsia-400/10 ring-2 ring-cyan-300/40 shadow-[0_0_24px]">
                <img
                  src="/postra.png"
                  alt="Postra logo"
                  className="h-8 w-8 rounded-xl select-none ring-2 ring-cyan-400/30 shadow-[0_0_12px]"
                />
              </span>
              <span className="text-xl font-semibold tracking-tight text-slate-100">
                Postra
              </span>
            </div>

            <h1 className="text-2xl font-semibold text-slate-100">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Already have an account?
              <Link
                to="/login"
                className="ms-1 underline underline-offset-4 text-cyan-300 hover:text-cyan-200"
              >
                Log in
              </Link>
            </p>

            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              <ErrorBox error={combinedErrorText} />
              <SuccessBox message={success} />

              <Input
                label="Username"
                value={form.userName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, userName: e.target.value }))
                }
                required
                autoComplete="username"
                placeholder="Your username"
                className="rounded-xl border-cyan-400/20 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-cyan-400"
              />

              <Input
                type="email"
                label="Email"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="rounded-xl border-cyan-400/20 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-cyan-400"
              />

              <div className="relative">
                <Input
                  type={showPw ? "text" : "password"}
                  label="Password"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  required
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="pr-12 rounded-xl border-cyan-400/20 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute inset-y-11 right-2 flex items-center text-slate-500 hover:text-slate-700 focus:outline-none"
                >
                  {showPw ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                </button>
              </div>

              <div className="relative mt-4">
                <Input
                  type={showConfirm ? "text" : "password"}
                  label="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="pr-12 rounded-xl border-cyan-400/20 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:ring-2 focus:ring-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute inset-y-11 right-2 flex items-center text-slate-500 hover:text-slate-700 focus:outline-none"
                >
                  {showConfirm ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                </button>
              </div>

              <Button
                type="submit"
                disabled={loading}
                aria-busy={loading}
                className="w-full rounded-2xl px-4 py-2.5 font-medium text-slate-900 bg-cyan-300 hover:bg-cyan-200 shadow-[0_10px_30px_rgba(34,211,238,0.35)] disabled:opacity-60"
              >
                {loading ? "Creating account…" : "Register"}
              </Button>
            </form>
          </div>
        </div>

        <style>{`
          @keyframes popIn {
            0% { transform: translateY(8px) scale(0.98); opacity: 0; }
            100% { transform: translateY(0) scale(1); opacity: 1; }
          }
        `}</style>
      </main>
    </AppShell>
  );
}
