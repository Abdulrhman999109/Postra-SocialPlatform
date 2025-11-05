import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, ErrorBox, Input } from "../components/Ui";
import { FaEye } from "react-icons/fa";
import AppShell from "../Layout/AppShell";
type LoginInput = { userName: string; password: string };

export default function LoginPage(): JSX.Element {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth() as { login: (input: LoginInput) => Promise<unknown> };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login({ userName, password });
      navigate("/profile", { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "UserName Or Paswword inValid";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
    <main className="relative min-h-[100svh] overflow-hidden bg-slate-950">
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
        <div
          className="
            w-full max-w-md rounded-3xl
            border border-cyan-400/20
            bg-slate-900/80 backdrop-blur-xl
            shadow-[0_30px_120px_rgba(99,102,241,0.25)]
            p-6 sm:p-8
            animate-[popIn_.6s_ease-out_both]
          "
        >
          <div className="group mb-6 flex items-center gap-2">
            <span className="inline-grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-400/10 to-fuchsia-400/10 ring-2 ring-cyan-300/40 shadow-[0_0_24px]">
              <img
                src="/postra.png"
                alt="Postra logo"
                className="h-8 w-8 rounded-xl select-none ring-2 ring-cyan-400/30 shadow-[0_0_12px]"
                loading="eager"
                decoding="async"
              />
            </span>
            <span className="text-xl font-semibold tracking-tight text-slate-100">Postra</span>
          </div>

          <h1 className="text-2xl font-semibold text-slate-100">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-400">
            Log in to continue. Don’t have an account?
            <Link
              to="/register"
              className="ms-1 underline underline-offset-4 text-cyan-300 hover:text-cyan-200"
            >
              Create one
            </Link>
          </p>

          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <ErrorBox error={error} />

            <Input
              label="Username"
              value={userName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUserName(e.target.value)}
              required
              autoComplete="username"
              className="rounded-xl border-cyan-400/20 bg-slate-900/60 px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Your username"
            />

            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                label="Password"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="pr-12 rounded-xl border-cyan-400/20 bg-slate-900/60 px-3 py-2 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute inset-y-11 right-2 flex items-center text-gray-900 hover:text-gray-500 focus:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <FaEye size={20} />
              </button>
            </div>


            <Button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="
                w-full rounded-2xl px-4 py-2.5 font-medium
                text-slate-900 bg-cyan-300 hover:bg-cyan-200
                shadow-[0_10px_30px_rgba(34,211,238,0.35)]
                disabled:opacity-60
              "
            >
              {loading ? "Signing in…" : "Login"}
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
