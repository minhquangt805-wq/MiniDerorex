import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { BLOG_POSTS, getProductById } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";
import { GoldenBrushFlourish } from "@/components/GoldenBrushFlourish";

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const relatedProducts = post.relatedProductIds
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <article className="mx-auto max-w-[940px] px-4 pt-[92px] pb-12 sm:px-6">
      <Link
        href="/goc-dan-moc"
        className="liquid-glass-nav-pill inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-[#5C164E] hover:bg-white/60"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại Góc đan móc</span>
      </Link>

      <div className="glass-card mt-5 p-6 text-[#5C164E] sm:p-9">
        <header>
          <span className="rounded-full border border-white/65 bg-white/35 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#5C164E]">
            {post.category}
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold italic leading-tight text-[#5C164E] sm:text-5xl">
            {post.title}
          </h1>
          <GoldenBrushFlourish variant="under-left" />
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-[#5C164E]/80">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {post.author}
            </span>
            <span>• {post.readTime}</span>
          </div>
        </header>

        <div className="mt-6 overflow-hidden rounded-[18px] border border-white/70">
          <img
            src={post.image}
            alt={post.title}
            className="aspect-[16/10] w-full object-cover"
          />
        </div>

        <div className="mt-7 space-y-5 text-[15.5px] leading-relaxed text-[#5C164E]/90">
          <p className="font-semibold text-[#5C164E]">{post.excerpt}</p>
          {post.paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-2 border-t border-white/55 pt-5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/65 bg-white/35 px-3.5 py-1 text-xs font-semibold text-[#5C164E]"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-3xl font-bold italic text-[#5C164E]">
            Sản phẩm được nhắc trong bài
          </h2>
          <GoldenBrushFlourish variant="under-left" />
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {relatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
