import React, { useEffect, useState } from "react";
import PostCard from "./PostCard";
import { Post } from "../../models/post";
import { http } from "../../lib/http";
import { ENDPOINTS } from "../../config";

type Props = {
  posts?: Post[];
  userId?: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  className?: string;
  emptyText?: React.ReactNode;
  loading?: boolean;
  error?: string;
};

export default function PostsList({
  posts: externalPosts,
  userId,
  title,
  subtitle,
  className = "",
  emptyText,
  loading: externalLoading,
  error: externalError,
}: Props): JSX.Element {
  const [posts, setPosts] = useState<Post[]>(externalPosts || []);
  const [loading, setLoading] = useState<boolean>(externalLoading || false);
  const [error, setError] = useState<string>(externalError || "");

  useEffect(() => {
    setPosts(externalPosts || []);
  }, [externalPosts]);

  useEffect(() => {
    setLoading(!!externalLoading);
  }, [externalLoading]);

  useEffect(() => {
    setError(externalError || "");
  }, [externalError]);

  useEffect(() => {
    if (externalPosts) return;
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError("");
        const url = userId ? ENDPOINTS.postsByUser(userId) : ENDPOINTS.posts;
        const data = await http<Post[]>("GET", url);
        setPosts(data || []);
      } catch (e: any) {
        setError(e?.message || "Failed to load posts");
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, [userId, externalPosts]);

  const handlePostDeleted = (id: string | number) => {
    setPosts((prev) => prev.filter((p) => String(p.id) !== String(id)));
  };

  return (
    <section className={className}>
      {(title || subtitle) && (
        <header className="mb-3">
          {title && <h2 className="text-lg font-semibold text-gray-100">{title}</h2>}
          {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
        </header>
      )}

      {error && (
        <div className="rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-red-300 text-sm mb-3">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : posts.length === 0 ? (
        <p className="text-sm text-gray-400">{emptyText || "No posts yet."}</p>
      ) : (
        <ul className="space-y-4">
          {posts.map((p) => (
            <li key={String(p.id)}>
              <PostCard post={p} onDeleted={handlePostDeleted} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
