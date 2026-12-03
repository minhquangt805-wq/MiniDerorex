"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Search, User } from "lucide-react";
import { BLOG_POSTS } from "@/data/catalog";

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
    <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Top Banner (matching 03-goc-dan-moc-blog.jpg) */}
      <div className="overflow-hidden rounded-3xl border border-[#EAE0D6] bg-[#F2EBF5]">
        <div className="grid items-center md:grid-cols-12">
          <div className="p-7 sm:p-10 md:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A3B63]">
              Nhật ký thủ công
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold text-[#4A193C] sm:text-5xl">
              Góc Đan Móc &amp; Cảm Hứng
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#6A495F]">
              Chuyện về từng cuộn sợi Milk Cotton mềm mại, mẹo bảo quản hoa len
              &amp; móc khóa luôn như mới và gợi ý chọn quà tinh tế cho mọi dịp.
            </p>
          </div>
          <div className="h-52 md:col-span-5 md:h-full">
            <img
              src="/images/story-craft.jpg"
              alt="Góc đan móc thủ công với len sợi và hoa len"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Search & Breadcrumb row */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F7484]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài viết..."
            className="w-full rounded-full border border-[#EAE0D6] bg-[#FFFDFB] py-2.5 pl-10 pr-4 text-xs text-[#4A193C] focus:border-[#7A3B63] focus:outline-none"
          />
        </div>
        <p className="text-xs text-[#8F7484]">
          <Link href="/" className="hover:text-[#4A193C]">
            Trang chủ
          </Link>{" "}
          / <span className="font-semibold text-[#4A193C]">Góc đan móc</span>
        </p>
      </div>

      {/* 2-Column Editorial Layout */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Horizontal Blog Cards */}
        <div className="space-y-6 lg:col-span-8">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-[#EAE0D6] bg-[#FFFDFB] p-12 text-center">
              <p className="font-display text-2xl font-bold text-[#4A193C]">
                Chưa tìm thấy bài viết phù hợp
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("");
                  setSelectedTag("");
                }}
                className="mt-4 rounded-full bg-[#4A193C] px-5 py-2 text-xs font-semibold text-[#FBF6F0]"
              >
                Xem tất cả bài viết
              </button>
            </div>
          ) : (
            filtered.map((post) => (
              <article
                key={post.id}
                className="group grid gap-5 overflow-hidden rounded-3xl border border-[#EAE0D6] bg-[#FFFDFB] p-4 transition-all hover:shadow-[0_12px_30px_rgba(74,25,60,0.06)] sm:grid-cols-12"
              >
                <Link
                  href={`/goc-dan-moc/${post.slug}`}
                  className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#F4ECE4] sm:col-span-5"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>

                <div className="flex flex-col justify-between py-1 sm:col-span-7">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A3B63]">
                      {post.category}
                    </span>
                    <Link
                      href={`/goc-dan-moc/${post.slug}`}
                      className="font-display mt-1.5 block text-2xl font-bold leading-snug text-[#4A193C] transition-colors group-hover:text-[#7A3B63]"
                    >
                      {post.title}
                    </Link>

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-[#8F7484]">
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

                    <p className="mt-3 text-xs leading-relaxed text-[#6A495F]">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-4">
                    <Link
                      href={`/goc-dan-moc/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A193C] underline underline-offset-4 hover:text-[#7A3B63]"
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

        {/* Right: Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Categories */}
          <div className="rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A193C]">
              Chuyên mục
            </h2>
            <ul className="mt-3 divide-y divide-[#EAE0D6]/70 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("")}
                  className={`flex w-full items-center justify-between py-2.5 text-left ${
                    selectedCategory === ""
                      ? "font-bold text-[#7A3B63]"
                      : "text-[#6A495F] hover:text-[#4A193C]"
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
                        ? "font-bold text-[#7A3B63]"
                        : "text-[#6A495F] hover:text-[#4A193C]"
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

          {/* Recent Posts */}
          <div className="rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A193C]">
              Bài viết mới nhất
            </h2>
            <div className="mt-4 space-y-3.5">
              {BLOG_POSTS.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  href={`/goc-dan-moc/${post.slug}`}
                  className="group flex items-center gap-3"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="h-14 w-16 shrink-0 rounded-xl bg-[#F4ECE4] object-cover"
                  />
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-xs font-semibold text-[#4A193C] group-hover:text-[#7A3B63]">
                      {post.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8F7484]">
                      {post.publishedAt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A193C]">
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
                    className={`rounded-full px-3 py-1 text-xs transition-colors ${
                      active
                        ? "bg-[#4A193C] font-semibold text-[#FBF6F0]"
                        : "border border-[#EAE0D6] bg-[#FBF6F0] text-[#6A495F] hover:border-[#7A3B63]"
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
