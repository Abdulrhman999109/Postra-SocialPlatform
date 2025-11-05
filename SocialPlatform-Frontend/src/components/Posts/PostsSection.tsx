import React from "react";
import PostsList from "./PostsList";

type Props = React.ComponentProps<typeof PostsList> & {
  cardTitle?: React.ReactNode;
  cardSubtitle?: React.ReactNode;
};

export default function PostsSection({
  cardTitle,
  cardSubtitle,
  ...listProps
}: Props): JSX.Element {
  return (
    <section
      className="
        rounded-3xl border border-cyan-400/20 
        bg-slate-900/80 backdrop-blur-xl 
        shadow-[0_8px_30px_rgb(2,132,199,0.15)]
        p-4 sm:p-6 space-y-4
      "
    >
      {(cardTitle || cardSubtitle) && (
        <header className="mb-4">
          {cardTitle && (
            <h2 className="text-xl font-semibold text-slate-100 tracking-tight">
              {cardTitle}
            </h2>
          )}
          {cardSubtitle && (
            <p className="text-sm text-slate-400 mt-1">{cardSubtitle}</p>
          )}
          <div className="mt-3 h-px w-full bg-gradient-to-r from-cyan-400/50 via-fuchsia-500/50 to-cyan-400/50" />
        </header>
      )}

      <PostsList {...listProps} />
    </section>
  );
}
