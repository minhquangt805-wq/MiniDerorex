import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { BLOG_POSTS, getProductById } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";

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
    <article className="mx-auto max-w-[900px] px-4 py-10 sm:px-6">
      <Link
        href="/goc-dan-moc"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A3B63] hover:text-[#4A193C]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Quay lại Góc đan móc</span>
      </Link>

      <header className="mt-5">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A3B63]">
          {post.category}
        </span>
        <h1 className="font-display mt-2 text-3xl font-bold leading-tight text-[#4A193C] sm:text-5xl">
          {post.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#8F7484]">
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

      <div className="mt-7 overflow-hidden rounded-3xl border border-[#EAE0D6] bg-[#F4ECE4]">
        <img
          src={post.image}
          alt={post.title}
          className="aspect-[16/10] w-full object-cover"
        />
      </div>

      <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-[#6A495F]">
        <p className="font-medium text-[#4A193C]">{post.excerpt}</p>
        {post.paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-2 border-t border-[#EAE0D6] pt-5">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[#EAE0D6] bg-[#F4ECE4] px-3.5 py-1 text-xs text-[#6A495F]"
          >
            #{tag}
          </span>
        ))}
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-[#EAE0D6] pt-10">
          <h2 className="font-display text-3xl font-bold text-[#4A193C]">
            Sản phẩm được nhắc trong bài
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {relatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
