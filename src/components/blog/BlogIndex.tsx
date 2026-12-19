'use client';

import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import type { Post } from '@/lib/content';
import { cn } from '../ui';

const CATEGORIES = ['All', 'Tournament Stories', 'MasterClass', 'Parent Guides'] as const;
type Category = 'All' | Post['category'];

export function BlogIndex({ posts: allPosts }: { posts: Post[] }) {
  const [category, setCategory] = useState<Category>('All');
  const posts = category === 'All' ? allPosts : allPosts.filter((p) => p.category === category);

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter posts by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={category === cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition-all',
              category === cat ? 'bg-ink text-white' : 'border border-navy-900/20 bg-white hover:border-navy-900'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {posts.map((post) => (
          <article
            key={post.slug}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-navy-900/15 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative h-56 overflow-hidden bg-ink">
              <Image
                src={post.image}
                alt=""
                fill
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-4 left-4 rounded-full bg-ink/85 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-white uppercase">
                {post.category}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className="font-mono text-[11px] tracking-[0.2em] text-navy-900/65 uppercase">{post.readTime}</p>
              <h2 className="mt-2 text-2xl font-bold">
                {/* Stretched link: whole card is clickable */}
                <Link href={`/blog/${post.slug}`} className="text-ink after:absolute after:inset-0 hover:text-blue">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 flex-1 text-base leading-relaxed text-navy-900/75">{post.excerpt}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase transition-all group-hover:gap-3">
                Read story <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
