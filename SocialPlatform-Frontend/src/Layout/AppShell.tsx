import React from "react";
import NavBar from "../components/NavBar";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    
    <div
      className="
        min-h-screen flex flex-col text-slate-100
        bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-800
        relative overflow-hidden
      "
    >
      <div
        className="
          absolute top-[-20%] left-[-20%] w-[80vw] h-[80vw]
          bg-cyan-400/10 blur-[120px] rounded-full pointer-events-none
        "
      />
      <div
        className="
          absolute bottom-[-30%] right-[-25%] w-[60vw] h-[60vw]
          bg-fuchsia-400/10 blur-[120px] rounded-full pointer-events-none
        "
      />

      <header className="sticky top-0 z-30">
        <NavBar />
      </header>
      
      <main
        className="
          flex-1 pb-[64px] md:pb-0 relative z-10
          px-3 sm:px-6 md:px-8
        "
      >
        {children}
      </main>
    </div>
  );
}
