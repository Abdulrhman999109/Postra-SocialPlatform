import * as React from "react";
import type { Post } from "../models/post";

type Options = {
  normalize: (x: any) => Post;
  sort?: "newest" | "oldest";
  hideMineId?: string | number | null;
};

function dateMs(p: Post): number {
  if (!p.createdDate) return 0;
  const d = new Date(p.createdDate);
  return isNaN(d.getTime()) ? 0 : d.getTime();
}

export function usePosts(
  fetcher: () => Promise<any[]>,
  { normalize, sort = "newest", hideMineId = null }: Options
) {
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const raw = await fetcher();
        const arr = (Array.isArray(raw) ? raw : raw ? [raw] : []).map(normalize);
        let out = arr;
        if (hideMineId != null) {
          out = out.filter(p => String(p.authorId ?? "") !== String(hideMineId));
        }
        out.sort((a, b) => {
          const A = dateMs(a), B = dateMs(b);
          return sort === "newest" ? B - A : A - B;
        });
        if (alive) setPosts(out);
      } catch (e: any) {
        if (alive) setError(e?.message || "Request failed");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [fetcher, normalize, sort, hideMineId]);

  return { posts, loading, error };
}
