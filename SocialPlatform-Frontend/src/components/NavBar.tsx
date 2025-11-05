import React from "react";
import { Link, NavLink as RRNavLink, useLocation } from "react-router-dom";
import {
  IoHomeOutline,
  IoChatbubbleOutline,
  IoCompassOutline,
  IoAddCircleOutline,
  IoNotificationsOutline,
  IoLogInOutline,
} from "react-icons/io5";
import { useAuth } from "../context/AuthContext";

type SmartLinkProps = {
  to: string;
  icon?: React.ReactNode;
  label: string;
  className?: string;
  onClick?: () => void;
};

function SmartLink({ to, icon, label, className = "", onClick }: SmartLinkProps) {
  return (
    <RRNavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        [
          "flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-medium transition",
          "text-slate-200 hover:text-cyan-100 hover:bg-white/5",
          isActive
            ? "text-cyan-100 bg-cyan-500/5 ring-1 ring-cyan-400/40 shadow-[0_0_12px_rgba(34,211,238,0.25)]"
            : "ring-1 ring-transparent",
          className,
        ].join(" ")
      }
    >
      {icon && <span className="text-lg leading-none">{icon}</span>}
      <span>{label}</span>
    </RRNavLink>
  );
}

function Avatar({ name }: { name?: string | null }) {
  const letter = (name?.trim() || "U").slice(0, 1).toUpperCase();
  return (
    <div
      className="
        h-9 w-9 rounded-full grid place-items-center text-sm font-semibold
        text-white
        ring-2 ring-cyan-400/40 shadow-[0_0_16px] shadow-cyan-400/30
        bg-gradient-to-br from-cyan-400 via-fuchsia-500 to-purple-600
      "
    >
      {letter}
    </div>
  );
}

function displayName(user?: { userName?: string | null; email?: string | null }) {
  return user?.userName?.trim() || user?.email?.trim() || "Account";
}

export default function NavBar(): JSX.Element {
  const { isAuthed, user, logout, authReady } = useAuth();
  const [accountOpen, setAccountOpen] = React.useState(false);
  const [theme, setTheme] = React.useState<"light" | "dark">("dark");
  const [isTop, setIsTop] = React.useState(true); 

  const location = useLocation();
  const name = displayName(user!);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  const isAuthRoute =
    location.pathname.startsWith("/login") ||
    location.pathname.startsWith("/register");

  const isExploreRoute =
    location.pathname.startsWith("/Explore") ||
    location.pathname === "/explore";

  React.useEffect(() => {
    const saved = localStorage.getItem("postra-theme") as "light" | "dark" | null;
    const prefersDark =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;

    const next: "light" | "dark" = saved ? saved : prefersDark ? "dark" : "light";
    setTheme(next);
    if (next === "dark") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, []);

  React.useEffect(() => {
    setAccountOpen(false);
  }, [location.pathname]);

  React.useEffect(() => {
    if (!accountOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [accountOpen]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("postra-theme", next);
      if (next === "dark") document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      return next;
    });
  };

  React.useEffect(() => {
    const onScroll = () => {
      setIsTop(window.scrollY < 40);
    };
    onScroll(); 
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isGuestUI = !authReady || !isAuthed;
  const showBottomNav = authReady && isAuthed && !isAuthRoute;

  return (
    <>
      <header
        className={[
          "sticky top-0 z-40 transition-all duration-300",
          "border-b border-cyan-500/10",
          "shadow-[0_6px_25px_rgba(0,0,0,0.35)]",
          isTop ? "bg-slate-950" : "bg-slate-950/70 backdrop-blur", 
        ].join(" ")}
      >
        <div className="h-[2px] w-full bg-gradient-to-r from-cyan-400/60 via-fuchsia-500/60 to-cyan-400/60" />

        <div className="w-full flex items-center justify-between px-2 sm:px-4 py-3 gap-4">
          <Link
            to={isAuthed ? "/HomePage" : "/"}
            className="flex items-center gap-2 text-slate-100 hover:text-cyan-100 transition"
          >
            <img
              src="/postra.png"
              alt="Postra logo"
              className="h-9 w-9 rounded-xl ring-2 ring-cyan-400/30 shadow-[0_0_16px] shadow-cyan-400/30"
            />
            <span className="text-lg md:text-xl font-semibold tracking-wide bg-gradient-to-r from-cyan-200 to-fuchsia-300 bg-clip-text text-transparent font-[Poppins]">
              Postra
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {isGuestUI ? (
              <>
                {location.pathname.startsWith("/login") ? (
                  <SmartLink
                    to="/Explore"
                    icon={<IoCompassOutline />}
                    label="Explore"
                  />
                ) : isExploreRoute ? (
                  <SmartLink to="/login" icon={<IoLogInOutline />} label="Login" />
                ) : (
                  <>
                    <SmartLink
                      to="/Explore"
                      icon={<IoCompassOutline />}
                      label="Explore"
                    />
                    <SmartLink to="/login" icon={<IoLogInOutline />} label="Login" />
                  </>
                )}
              </>
            ) : (
              <>
                <SmartLink to="/Explore" icon={<IoCompassOutline />} label="Explore" />
                <SmartLink to="/HomePage" icon={<IoHomeOutline />} label="Home" />
                <SmartLink
                  to="/post/new"
                  icon={<IoAddCircleOutline />}
                  label="Post"
                  className="bg-cyan-500/15 text-cyan-50 ring-1 ring-cyan-400/50 hover:bg-cyan-500/25"
                />
                <SmartLink to="/Chats" icon={<IoChatbubbleOutline />} label="Chat" />
                <SmartLink
                  to="/Notification"
                  icon={<IoNotificationsOutline />}
                  label="Alerts"
                />
              </>
            )}
          </nav>

          {authReady && isAuthed ? (
            <div
              className="relative flex items-center gap-2 pr-2 sm:pr-4"
              ref={menuRef}
            >
              <button
                onClick={() => setAccountOpen((s) => !s)}
                className="flex items-center gap-2 cursor-pointer hover:opacity-90"
              >
                <Avatar name={name} />
 
              </button>

              {accountOpen && (
                <div
                  className="
                    absolute right-0 top-[110%] w-56
                    rounded-2xl border border-cyan-400/15
                    bg-slate-950/90 backdrop-blur-xl
                    shadow-[0_12px_40px_rgba(0,0,0,0.45)]
                    p-1 z-50
                  "
                >
                  <Link
                    to="/profile"
                    className="
                      block rounded-xl px-3 py-2 text-sm
                      text-slate-100 hover:text-cyan-100 hover:bg-white/5
                    "
                    onClick={() => setAccountOpen(false)}
                  >
                    My Profile
                  </Link>

                  <button
                    onClick={() => {
                      toggleTheme();
                      setAccountOpen(false);
                    }}
                    className="
                      w-full text-left rounded-xl px-3 py-2 text-sm
                      text-slate-100 hover:text-cyan-100 hover:bg-white/5
                      flex items-center justify-between
                    "
                  >
                    <span>Appearance</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-900/80 text-slate-100">
                      {theme === "dark" ? "Dark" : "Light"}
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setAccountOpen(false);
                      logout();
                    }}
                    className="
                      w-full text-left rounded-xl px-3 py-2 text-sm
                      text-rose-300 hover:text-rose-200 hover:bg-rose-500/10
                    "
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="pr-2 sm:pr-4 flex md:hidden gap-2">
              {location.pathname.startsWith("/login") ? (
                <SmartLink to="/Explore" icon={<IoCompassOutline />} label="Explore" />
              ) : isExploreRoute ? (
                <SmartLink to="/login" icon={<IoLogInOutline />} label="Login" />
              ) : (
                <>
                  <SmartLink to="/Explore" icon={<IoCompassOutline />} label="Explore" />
                  <SmartLink to="/login" icon={<IoLogInOutline />} label="Login" />
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {showBottomNav && (
        <footer
          className="
            fixed bottom-0 left-0 right-0 z-40
            flex md:hidden items-center justify-around
            bg-slate-950/90 backdrop-blur
            border-t border-cyan-500/10
            py-2
          "
        >
          <RRNavLink
            to="/HomePage"
            className={({ isActive }) =>
              [
                "flex flex-col items-center text-[11px] leading-none px-2 py-1.5 rounded-xl",
                "text-slate-200 hover:text-cyan-100 hover:bg-white/5",
                isActive
                  ? "text-cyan-100 bg-cyan-500/10 ring-1 ring-cyan-400/30 shadow-sm"
                  : "ring-1 ring-transparent",
              ].join(" ")
            }
          >
            <IoHomeOutline className="text-lg mb-0.5" />
            <span>Home</span>
          </RRNavLink>

          <RRNavLink
            to="/Explore"
            className={({ isActive }) =>
              [
                "flex flex-col items-center text-[11px] leading-none px-2 py-1.5 rounded-xl",
                "text-slate-200 hover:text-cyan-100 hover:bg-white/5",
                isActive
                  ? "text-cyan-100 bg-cyan-500/10 ring-1 ring-cyan-400/30 shadow-sm"
                  : "ring-1 ring-transparent",
              ].join(" ")
            }
          >
            <IoCompassOutline className="text-lg mb-0.5" />
            <span>Explore</span>
          </RRNavLink>

          <RRNavLink
            to="/post/new"
            className={({ isActive }) =>
              [
                "flex flex-col items-center text-[11px] leading-none px-2 py-1.5 rounded-2xl",
                "ring-1 ring-cyan-400/40 bg-cyan-500/10 text-cyan-100 hover:bg-cyan-500/20",
                isActive ? "shadow-[0_0_16px_rgba(34,211,238,0.35)]" : "",
              ].join(" ")
            }
          >
            <IoAddCircleOutline className="text-lg mb-0.5" />
            <span>Post</span>
          </RRNavLink>

          <RRNavLink
            to="/Chats"
            className={({ isActive }) =>
              [
                "flex flex-col items-center text-[11px] leading-none px-2 py-1.5 rounded-xl",
                "text-slate-200 hover:text-cyan-100 hover:bg-white/5",
                isActive
                  ? "text-cyan-100 bg-cyan-500/10 ring-1 ring-cyan-400/30 shadow-sm"
                  : "ring-1 ring-transparent",
              ].join(" ")
            }
          >
            <IoChatbubbleOutline className="text-lg mb-0.5" />
            <span>Chat</span>
          </RRNavLink>

          <RRNavLink
            to="/Notification"
            className={({ isActive }) =>
              [
                "flex flex-col items-center text-[11px] leading-none px-2 py-1.5 rounded-xl",
                "text-slate-200 hover:text-cyan-100 hover:bg-white/5",
                isActive
                  ? "text-cyan-100 bg-cyan-500/10 ring-1 ring-cyan-400/30 shadow-sm"
                  : "ring-1 ring-transparent",
              ].join(" ")
            }
          >
            <IoNotificationsOutline className="text-lg mb-0.5" />
            <span>Alerts</span>
          </RRNavLink>
        </footer>
      )}
    </>
  );
}
