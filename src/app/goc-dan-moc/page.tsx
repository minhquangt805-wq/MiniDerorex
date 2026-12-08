"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Search, User } from "lucide-react";
import { BLOG_POSTS } from "@/data/catalog";
import { GoldenBrushFlourish } from "@/components/GoldenBrushFlourish";

const ALL_CATEGORIES = Array.from(new Set(BLOG_POSTS.map((p) => p.category)));
const ALL_TAGS = Array.from(new Set(BLOG_POSTS.flatMap((p) => p.tags)));

export default function BlogPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      if (selectedCategory && post.category !== selectedCategory) return false;
      if (selectedTag && !post.tags.includes(selectedTag)) return false;
      if (
        q &&
        !post.title.toLowerCase().includes(q) &&
        !post.excerpt.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, selectedCategory, selectedTag]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-[92px] pb-12 sm:px-6 lg:px-8">
      {/* Top Glass Banner */}
      <div className="glass-card overflow-hidden p-5 sm:p-7">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="text-[#5C164E] md:col-span-7">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C164E]/75">
              Nhật ký thủ công
            </span>
            <h1 className="font-display mt-1.5 text-3xl font-bold italic text-[#5C164E] sm:text-5xl">
              Góc Đan Móc &amp; Cảm Hứng
            </h1>
            <GoldenBrushFlourish variant="under-left" />
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#5C164E]/88">
              Chuyện về từng cuộn sợi Milk Cotton mềm mại, mẹo bảo quản hoa len
              &amp; móc khóa luôn như mới và gợi ý chọn quà tinh tế cho mọi dịp.
            </p>
          </div>
          <div className="h-52 overflow-hidden rounded-[18px] border border-white/70 md:col-span-5 md:h-full">
            <img
              src="/images/story-craft.jpg"
              alt="Góc đan móc thủ công với len sợi và hoa len"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Search & Breadcrumb row */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#5C164E]/75" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài viết..."
            className="liquid-glass-input !rounded-full !py-2.5 !pl-10 !pr-4 !text-xs"
          />
        </div>
        <p className="liquid-glass-nav-pill px-4 py-1.5 text-xs text-[#5C164E]/80">
          <Link href="/" className="hover:text-[#5C164E] hover:underline">
            Trang chủ
          </Link>{" "}
          / <span className="font-bold text-[#5C164E]">Góc đan móc</span>
        </p>
      </div>

      {/* 2-Column Glass Editorial Layout */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Frosted Glass Blog Cards */}
        <div className="space-y-5 lg:col-span-8">
          {filtered.length === 0 ? (
            <div className="glass-card p-12 text-center text-[#5C164E]">
              <p className="font-display text-2xl font-bold italic">
                Chưa tìm thấy bài viết phù hợp
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("");
                  setSelectedTag("");
                }}
                className="btn-plum-solid mt-4 px-5 py-2.5 text-xs font-semibold"
              >
                Xem tất cả bài viết
              </button>
            </div>
          ) : (
            filtered.map((post) => (
              <article
                key={post.id}
                className="glass-card glass-hover-lift group grid gap-5 overflow-hidden p-4 text-[#5C164E] sm:grid-cols-12"
              >
                <Link
                  href={`/goc-dan-moc/${post.slug}`}
                  className="aspect-[4/3] overflow-hidden rounded-[16px] border border-white/65 bg-white/30 sm:col-span-5"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>

                <div className="flex flex-col justify-between py-1 sm:col-span-7">
                  <div>
                    <span className="rounded-full border border-white/65 bg-white/35 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#5C164E]">
                      {post.category}
                    </span>
                    <Link
                      href={`/goc-dan-moc/${post.slug}`}
                      className="font-display mt-2 block text-2xl font-bold leading-snug text-[#5C164E] group-hover:underline"
                    >
                      {post.title}
                    </Link>

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#5C164E]/75">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {post.publishedAt}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {post.author}
                      </span>
                      <span>• {post.readTime}</span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[#5C164E]/88">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-4">
                    <Link
                      href={`/goc-dan-moc/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C164E] underline underline-offset-4 hover:opacity-80"
                    >
                      <span>Đọc tiếp</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Right: Frosted Glass Sidebar */}
        <aside className="space-y-5 text-[#5C164E] lg:col-span-4">
          <div className="glass-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C164E]">
              Chuyên mục
            </h2>
            <ul className="mt-3 divide-y divide-white/50 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("")}
                  className={`flex w-full items-center justify-between py-2.5 text-left ${
                    selectedCategory === ""
                      ? "font-bold text-[#5C164E]"
                      : "text-[#5C164E]/80 hover:text-[#5C164E]"
                  }`}
                >
                  <span>Tất cả bài viết</span>
                  <span>({BLOG_POSTS.length})</span>
                </button>
              </li>
              {ALL_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedCategory(selectedCategory === cat ? "" : cat)
                    }
                    className={`flex w-full items-center justify-between py-2.5 text-left ${
                      selectedCategory === cat
                        ? "font-bold text-[#5C164E]"
                        : "text-[#5C164E]/80 hover:text-[#5C164E]"
                    }`}
                  >
                    <span>{cat}</span>
                    <span>
                      ({BLOG_POSTS.filter((p) => p.category === cat).length})
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C164E]">
              Bài viết mới nhất
            </h2>
            <div className="mt-4 space-y-3">
              {BLOG_POSTS.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  href={`/goc-dan-moc/${post.slug}`}
                  className="liquid-glass-subcard group flex items-center gap-3 p-2 hover:bg-white/45"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="h-14 w-16 shrink-0 rounded-xl border border-white/70 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="font-display line-clamp-2 text-xs font-bold text-[#5C164E] group-hover:underline">
                      {post.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5C164E]/75">
                      {post.publishedAt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="glass-card p-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C164E]">
              Từ khóa
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {ALL_TAGS.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(active ? "" : tag)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#5C164E] text-white"
                        : "border border-white/60 bg-white/30 text-[#5C164E] hover:bg-white/55"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
