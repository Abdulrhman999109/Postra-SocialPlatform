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
          <img
            src="postra.png"
            alt="Postra Icon"
            width="50"
            height="50"
          />
        </span>
      </span>
      <span className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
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

export default function Privacy(): JSX.Element {
  return (
    <main className="relative min-h-[100svh] bg-white text-slate-900 overflow-hidden dark:bg-slate-950 dark:text-slate-100">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.03] dark:hidden"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15,23,42,0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.11) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden dark:block opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <GradientOrb className="-top-44 -left-32 animate-orbit-slow" />
      <GradientOrb
        className="-bottom-64 -right-40 animate-orbit-slower"
        color="from-fuchsia-400/25 via-cyan-400/20 to-transparent"
        size="w-[42rem] h-[42rem]"
      />

      <header className="relative z-10">
        <div className="mx-auto max-w-6xl px-4 py-5 flex items-center gap-3">
          <Logo />
          <nav className="ms-auto flex items-center gap-2">
            <Link
              to="/"
              className="
                rounded-xl px-3 py-2 text-sm
                text-slate-700 hover:text-cyan-700 hover:bg-slate-100
                ring-1 ring-slate-200
                dark:text-slate-200 dark:hover:text-cyan-200 dark:hover:bg-white/5
                dark:ring-white/10
              "
            >
              Home
            </Link>
            <Link
              to="/Explore"
              className="
                hidden sm:inline-flex rounded-xl px-3 py-2 text-sm
                text-slate-700 hover:text-cyan-700 hover:bg-slate-100
                ring-1 ring-slate-200
                dark:text-slate-200 dark:hover:text-cyan-200 dark:hover:bg-white/5
                dark:ring-white/10
              "
            >
              Explore
            </Link>
            <Link
              to="/login"
              className="
                rounded-xl px-3 py-2 text-sm
                text-slate-700 hover:text-cyan-700 hover:bg-slate-100
                ring-1 ring-slate-200
                dark:text-slate-200 dark:hover:text-cyan-200 dark:hover:bg-white/5
                dark:ring-white/10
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

      <section className="relative z-10 pt-6 pb-14 sm:pt-10">
        <div className="mx-auto max-w-4xl px-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50/60 px-3 py-1 text-xs text-cyan-900 shadow-sm dark:border-cyan-400/30 dark:bg-cyan-500/10 dark:text-cyan-100 dark:shadow-[0_0_20px_rgba(34,211,238,0.25)]">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-ping"></span>
            Privacy Policy
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 leading-tight dark:text-slate-100">
            Privacy Policy for <span className="text-cyan-500 dark:text-cyan-200">Postra</span>
          </h1>
          <p className="mt-3 text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed dark:text-slate-300">
            This Privacy Policy describes how Postra collects, uses, stores, and
            protects your personal data when you use our platform, websites, and
            related services (together, the “Service”). By using Postra, you
            agree to the practices described here.
          </p>
          <p className="mt-2 text-slate-400 text-xs dark:text-slate-400">
            Last updated: {new Date().toLocaleDateString()}
          </p>

          <div
            className="
              mt-8 rounded-3xl border border-slate-200 bg-white/85 backdrop-blur
              shadow-[0_16px_50px_rgba(15,23,42,0.08)]
              dark:border-cyan-400/15 dark:bg-slate-900/60 dark:shadow-[0_16px_80px_rgba(15,23,42,0.45)]
            "
          >
            <div className="p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed dark:text-slate-200">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-50">
                  <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-300/40 text-[11px] grid place-items-center text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-50">
                    1
                  </span>
                  Information We Collect
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  We may collect the following categories of information:
                </p>
                <ul className="mt-3 space-y-2 text-slate-600 dark:text-slate-300">
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>
                      <strong>Account data</strong>: name, username, email, profile photo
                      (avatar), and any info you choose to add to your profile.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>
                      <strong>Content data</strong>: posts, comments, likes, followers &
                      following, messages or conversations (if available).
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>
                      <strong>Usage & device data</strong>: IP address, browser, device type,
                      pages visited, time spent, and general log data — used to keep the
                      platform secure and improve performance.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>
                      <strong>Communications</strong>: when you contact us, we keep the
                      message to respond and improve our support.
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-50">
                  <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-300/40 text-[11px] grid place-items-center text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-50">
                    2
                  </span>
                  How We Use Your Data
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  We use the information we collect for purposes such as:
                </p>
                <ul className="mt-3 space-y-2 text-slate-600 dark:text-slate-300">
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Operating and maintaining the Service.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>
                      Showing your posts, comments, and profile to other users — as expected
                      in a social platform.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Improving security, detecting fraud, abuse, or unauthorized access.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Personalizing the experience, feeds, and notifications.</span>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-50">
                  <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-300/40 text-[11px] grid place-items-center text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-50">
                    3
                  </span>
                  International & Global Use
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  Postra is designed to be used globally. Your data may be processed in
                  countries other than the one you reside in. We take reasonable measures to
                  protect your information and only work with trusted service providers.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-50">
                  <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-300/40 text-[11px] grid place-items-center text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-50">
                    4
                  </span>
                  Cookies & Tracking
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  We may use cookies, local storage, and similar technologies to:
                </p>
                <ul className="mt-3 space-y-2 text-slate-600 dark:text-slate-300">
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Keep you signed in.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Remember your preferences and theme.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Measure usage so we can improve the app.</span>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-50">
                  <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-300/40 text-[11px] grid place-items-center text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-50">
                    5
                  </span>
                  Sharing & Disclosure
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  We do <span className="font-semibold">not</span> sell your personal data.
                  We may share limited data with:
                </p>
                <ul className="mt-3 space-y-2 text-slate-600 dark:text-slate-300">
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Service providers (hosting, analytics, emailing).</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Authorities, if required by law or to protect users and the platform.</span>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-50">
                  <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-300/40 text-[11px] grid place-items-center text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-50">
                    6
                  </span>
                  Your Rights
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  Depending on your location, you may have the right to:
                </p>
                <ul className="mt-3 space-y-2 text-slate-600 dark:text-slate-300">
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Access the data we hold about you.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Request correction or deletion.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[5px] h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
                    <span>Object to certain processing activities.</span>
                  </li>
                </ul>
                <p className="mt-2 text-slate-500 text-xs dark:text-slate-400">
                  To exercise any of these rights, contact us at:
                  <span className="ms-1 text-cyan-600 dark:text-cyan-200">
                    privacy@postra.app
                  </span>{" "}
                  (example).
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-50">
                  <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-300/40 text-[11px] grid place-items-center text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-50">
                    7
                  </span>
                  Data Retention
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  We keep your data for as long as your account is active or as long as
                  needed for legitimate business, security, and legal reasons. Public content
                  (like posts or comments) may remain visible to others even after you delete
                  your account if it was re-shared or quoted by other users.
                </p>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 dark:text-slate-50">
                  <span className="h-6 w-6 rounded-lg bg-cyan-500/10 border border-cyan-300/40 text-[11px] grid place-items-center text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-50">
                    8
                  </span>
                  Changes to This Policy
                </h2>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  We may update this Privacy Policy from time to time. We will notify you of
                  material changes (for example via in-app message). The updated version will
                  be effective once posted.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-cyan-600 hover:text-cyan-500 dark:text-cyan-200 dark:hover:text-cyan-100"
            >
              ← Back to home
            </Link>
            <span className="text-slate-400 text-xs dark:text-slate-500">
              © {new Date().getFullYear()} Postra — All rights reserved.
            </span>
          </div>
        </div>
      </section>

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
        .animate-float-slow { animation: floatY 6s ease-in-out infinite; }
        .animate-orbit-slow { animation: orbitSlow 28s ease-in-out infinite; }
        .animate-orbit-slower { animation: orbitSlow 36s ease-in-out infinite; }
      `}</style>
    </main>
  );
}
