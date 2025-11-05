import React from "react";
import { Link } from "react-router-dom";

function Logo({ className = "" }: { className?: string }) {
  return (
    
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <span
        className="
          inline-grid place-items-center h-9 w-9 rounded-xl
          shadow-[0_0_24px] shadow-cyan-400/40 ring-2 ring-cyan-300/40
          animate-float-slow
        "
      >
        <span>
          <img src="postra.png" alt="Postra Icon" width="50" height="50" />
        </span>
      </span>
      <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
        Postra
      </span>
    </div>
  );
}

function GradientOrb({
  className = "",
  color = "from-cyan-400/30 via-fuchsia-400/20 to-transparent",
  size = "w-[36rem] h-[36rem]",
  style,
}: {
  className?: string;
  color?: string;
  size?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`
        pointer-events-none absolute blur-3xl rounded-full
        bg-gradient-to-br ${color} ${size} ${className}
      `}
      style={style}
    />
  );
}

function SparkParticle({ delay = 0, className = "" }: { delay?: number; className?: string }) {
  return (
    <span
      className={`
        absolute block h-[2px] w-[2px] rounded-full bg-cyan-300/70
        shadow-[0_0_10px_rgba(34,211,238,0.7)]
        animate-spark
        ${className}
      `}
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}

export default function Landing(): JSX.Element {
  return (
    <main className="relative min-h-[100svh] bg-slate-950 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <GradientOrb className="-top-40 -left-32 animate-orbit-slow" />
      <GradientOrb
        className="-bottom-60 -right-40 animate-orbit-slower"
        color="from-fuchsia-400/25 via-cyan-400/20 to-transparent"
        size="w-[42rem] h-[42rem]"
      />

      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 22 }).map((_, i) => (
          <SparkParticle
            key={i}
            delay={i * 120}
            className={`left-[${(i * 7) % 100}%] top-[${(i * 11) % 100}%]`}
          />
        ))}
      </div>

      <header className="relative z-10">
        <div className="mx-auto max-w-6xl px-4 py-5 flex items-center gap-3">
          <Logo />
          <nav className="ms-auto flex items-center gap-2">
            <Link
              to="/Explore"
              className="
                hidden sm:inline-flex rounded-xl px-3 py-2 text-sm
                text-slate-200 hover:text-cyan-200 hover:bg-white/5
                ring-1 ring-white/10
              "
            >
              Explore 
            </Link>
            <Link
              to="/login"
              className="
                rounded-xl px-3 py-2 text-sm
                text-slate-200 hover:text-cyan-200 hover:bg-white/5
                ring-1 ring-white/10
              "
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="
                rounded-xl px-3 py-2 text-sm font-medium
                text-slate-900 bg-cyan-300 hover:bg-cyan-200
                shadow-[0_10px_30px_rgba(34,211,238,0.35)]
              "
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative z-10">
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:pt-14 sm:pb-16">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.25)]">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-ping"></span>
                Write and Inspire
              </div>

              <h1 className="mt-4 text-4xl sm:text-6xl font-semibold tracking-tight text-slate-100 leading-[1.05]">
                Where <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-300 drop-shadow-[0_0_20px_rgba(34,211,238,0.35)]">posts</span> spark
                <br /> conversations.
              </h1>

              <p className="mt-4 text-slate-300 text-base sm:text-lg max-w-xl">
                Share thoughts, get likes, receive comments, and follow creators you love — all in a vibrant, neon-inspired space.
              </p>

              <div className="mt-6 flex items-center gap-3">
                <Link
                  to="/register"
                  className="
                    group inline-flex items-center gap-2 rounded-2xl px-5 py-3
                    text-slate-900 bg-cyan-300 hover:bg-cyan-200 font-medium
                    shadow-[0_10px_30px_rgba(34,211,238,0.35)]
                    transition
                  "
                >
                  Start posting
                  <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </Link>

                <Link
                  to="/Explore"
                  className="
                    inline-flex items-center gap-2 rounded-2xl px-5 py-3
                    text-cyan-100 ring-1 ring-cyan-300/40 hover:bg-white/5
                    bg-cyan-500/10
                  "
                >
                  Explore Feed
                </Link>
              </div>

              <div className="mt-8 flex items-center gap-6 text-slate-400 text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                  Smooth & fast
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-400"></span>
                  Built for creators
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300"></span>
                  Minimal & modern
                </div>
              </div>
            </div>

            <div className="relative">
              <div
                className="
                  relative rounded-3xl border border-cyan-400/20
                  bg-slate-900/70 backdrop-blur-xl
                  shadow-[0_30px_120px_rgba(99,102,241,0.25)]
                  p-3 sm:p-4 animate-pop-in
                "
              >
                <div className="aspect-[16/10] rounded-2xl overflow-hidden ring-1 ring-white/10 bg-gradient-to-b from-slate-900 to-slate-900/60 relative">
                  <div className="absolute inset-x-0 top-0 h-10 bg-white/5 animate-shimmer"></div>

                  <div className="absolute inset-0 p-4 sm:p-6 space-y-4 overflow-hidden">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className="
                          rounded-2xl border border-white/10 bg-white/5
                          backdrop-blur
                          p-3
                          hover:bg-white/10 transition
                        "
                        style={{
                          animation: `floatY 6s ease-in-out infinite`,
                          animationDelay: `${i * 150}ms`,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-cyan-400 to-fuchsia-500 ring-2 ring-white/10"></div>
                          <div className="h-2 w-24 rounded bg-white/20"></div>
                          <div className="h-2 w-10 rounded bg-white/10 ms-auto"></div>
                        </div>
                        <div className="mt-3 space-y-2">
                          <div className="h-2.5 w-[85%] rounded bg-white/15"></div>
                          <div className="h-2.5 w-[70%] rounded bg-white/10"></div>
                          <div className="h-2.5 w-[60%] rounded bg-white/10"></div>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <div className="h-6 w-12 rounded bg-cyan-400/15 ring-1 ring-cyan-300/25"></div>
                          <div className="h-6 w-14 rounded bg-fuchsia-400/15 ring-1 ring-fuchsia-300/25"></div>
                          <div className="h-6 w-10 rounded bg-white/10 ms-auto"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <span className="absolute -right-6 -top-6 h-10 w-10 rounded-full bg-cyan-300/20 blur-xl animate-pulse-slow"></span>
              <span className="absolute -left-8 -bottom-8 h-12 w-12 rounded-full bg-fuchsia-400/20 blur-xl animate-pulse-slow"></span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mt-4">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: "Write & share", desc: "Post text instantly with beautiful formatting." },
              { title: "Likes & comments", desc: "Engage with creators in real time." },
              { title: "Follow creators", desc: "Build your personal feed around what you love." },
              { title: "Ultra-fast UX", desc: "Sleek neon UI with buttery animations." },
            ].map((f, i) => (
              <div
                key={i}
                className="
                  rounded-2xl p-5
                  border border-cyan-400/20 bg-slate-900/70 backdrop-blur
                  hover:bg-slate-900/80 hover:border-cyan-300/30
                  transition shadow-[0_10px_40px_rgba(34,211,238,0.12)]
                  animate-pop-in
                "
                style={{ animationDelay: `${150 * i}ms` }}
              >
                <div className="text-cyan-200 text-sm font-semibold">{f.title}</div>
                <div className="mt-1 text-slate-300 text-sm">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-4">
          <div
            className="
              rounded-3xl p-6 sm:p-10
              border border-cyan-400/20 bg-slate-900/70 backdrop-blur-xl
              shadow-[0_30px_120px_rgba(34,211,238,0.18)]
              text-center
              animate-pop-in
            "
            style={{ animationDelay: "200ms" }}
          >
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-100">
              Join Postra today
            </h2>
            <p className="mt-2 text-slate-300">
              Create your first post in seconds and spark a conversation.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Link
                to="/register"
                className="
                  group inline-flex items-center gap-2 rounded-2xl px-5 py-3
                  text-slate-900 bg-cyan-300 hover:bg-cyan-200 font-medium
                  shadow-[0_10px_30px_rgba(34,211,238,0.35)]
                  transition
                "
              >
                Get started
                <span className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
              <Link
                to="/Explore"
                className="
                  inline-flex items-center gap-2 rounded-2xl px-5 py-3
                  text-cyan-100 ring-1 ring-cyan-300/40 hover:bg-white/5
                  bg-cyan-500/10
                "
              >
                Explore Feed
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-6 text-slate-400 text-sm flex items-center justify-between">
          <span>© {new Date().getFullYear()} Postra</span>
          <h5>Developed by Abdulrahman Balubaid</h5>
          <div className="flex items-center gap-9 ">
            
            <Link className="hover:text-cyan-200" to="/Privacy">Privacy</Link>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes floatY {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @keyframes orbitSlow {
          0% { transform: rotate(0deg) translateY(0); }
          50% { transform: rotate(180deg) translateY(-12px); }
          100% { transform: rotate(360deg) translateY(0); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); opacity: 0.35; }
          100% { transform: translateX(100%); opacity: 0.2; }
        }
        @keyframes spark {
          0% { transform: translateY(0) scale(1); opacity: 0.9; }
          50% { transform: translateY(-8px) scale(1.25); opacity: 0.5; }
          100% { transform: translateY(0) scale(1); opacity: 0.9; }
        }
        @keyframes popIn {
          0% { transform: translateY(8px) scale(0.98); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }

        .animate-float-slow { animation: floatY 6s ease-in-out infinite; }
        .animate-orbit-slow { animation: orbitSlow 28s ease-in-out infinite; }
        .animate-orbit-slower { animation: orbitSlow 36s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse 2.8s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        .animate-shimmer { position: relative; overflow: hidden; }
        .animate-shimmer::after {
          content: "";
          position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
          transform: translateX(-100%);
          animation: shimmer 2.2s ease-in-out infinite;
        }
        .animate-spark { animation: spark 2.8s ease-in-out infinite; }

        .animate-pop-in { animation: popIn .6s ease-out both; }
      `}</style>
    </main>
  );
}
