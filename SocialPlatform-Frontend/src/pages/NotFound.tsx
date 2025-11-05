import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NotFound() {
  const navigate = useNavigate();
  const { user } = useAuth() as { user: any | null };

  useEffect(() => {
    if (user) navigate("/home");
    else navigate("/land");
  }, [user, navigate]);

  return (
    <main
      className="
        relative min-h-[100svh]
        flex flex-col items-center justify-center overflow-hidden text-center
        bg-white text-slate-900
        dark:bg-slate-950 dark:text-slate-100
      "
    >
      <div
        className="
          absolute -top-40 -left-32 w-[30rem] h-[30rem]
          bg-gradient-to-br from-cyan-300/30 via-fuchsia-300/20 to-transparent
          blur-3xl rounded-full animate-pulse-slow
          dark:from-cyan-400/30 dark:via-fuchsia-400/20
        "
      ></div>
      <div
        className="
          absolute -bottom-60 -right-40 w-[35rem] h-[35rem]
          bg-gradient-to-br from-fuchsia-300/25 via-cyan-300/20 to-transparent
          blur-3xl rounded-full animate-pulse-slow
          dark:from-fuchsia-400/25 dark:via-cyan-400/20
        "
      ></div>

      <h1
        className="
          text-[6rem] sm:text-[8rem] font-bold text-transparent bg-clip-text
          bg-gradient-to-r from-cyan-400 to-fuchsia-400
          drop-shadow-[0_0_40px_rgba(34,211,238,0.4)]
          dark:from-cyan-300 dark:to-fuchsia-300
        "
      >
        404
      </h1>

      <p className="text-slate-600 dark:text-slate-300 text-lg sm:text-xl mt-2">
        The page you’re looking for doesn’t exist 💭
      </p>

      <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
        It seems you’ve lost your way — let’s get you back home 
      </p>

      <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
        <Link
          to="/HomePage"
          className="
            rounded-2xl px-5 py-3
            bg-cyan-400 text-slate-900 font-medium
            hover:bg-cyan-300 transition
            shadow-[0_10px_30px_rgba(34,211,238,0.35)]
            dark:bg-cyan-300 dark:hover:bg-cyan-200
          "
        >
          Back to Home
        </Link>
        <Link
          to="/Explore"
          className="
            rounded-2xl px-5 py-3
            text-cyan-700 ring-1 ring-cyan-400/40 bg-cyan-50 hover:bg-cyan-100
            transition
            dark:text-cyan-100 dark:ring-cyan-300/40 dark:bg-cyan-500/10 dark:hover:bg-white/5
          "
        >
          Explore Feed
        </Link>
      </div>

      {Array.from({ length: 18 }).map((_, i) => (
        <span
          key={i}
          className="
            absolute block h-[2px] w-[2px] rounded-full
            bg-cyan-400/60 shadow-[0_0_10px_rgba(34,211,238,0.6)]
            animate-spark
            dark:bg-cyan-300/60
          "
          style={{
            left: `${(i * 11) % 100}%`,
            top: `${(i * 7) % 100}%`,
            animationDelay: `${i * 120}ms`,
          }}
        />
      ))}

      <style>{`
        @keyframes spark {
          0%, 100% { transform: translateY(0); opacity: 0.8; }
          50% { transform: translateY(-8px); opacity: 0.4; }
        }
        .animate-spark { animation: spark 3s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse 3s ease-in-out infinite; }
      `}</style>
    </main>
  );
}
