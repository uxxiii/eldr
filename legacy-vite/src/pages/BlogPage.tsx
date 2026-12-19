import { ArrowRight, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { BLOG_POSTS, type BlogPost } from '../data/eldrData';

export function BlogPage() {
  const [category, setCategory] = useState<'All' | BlogPost['category']>('All');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  const filtered =
    category === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((p) => p.category === category);

  return (
    <div>
      <section className="bg-navy-circular pt-28 pb-16 text-white sm:pt-32 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1 text-[11px] font-medium tracking-[0.18em] uppercase">
            <BookOpen className="h-3.5 w-3.5" />
            eldr.co.in · Blogs &amp; Stories
          </div>
          <h1 className="font-display mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Blogs and Stories
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Tournament dispatches, MasterClass recaps, and practical guides for parents
            and young debaters.
          </p>

          <div className="mt-7 flex flex-wrap gap-2">
            {(
              ['All', 'Tournament Stories', 'MasterClass', 'Parent Guides'] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  category === cat
                    ? 'bg-white text-[#05070D]'
                    : 'border border-white/20 bg-white/5 text-white/80 hover:bg-white/15'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F4F7FC] py-16 text-[#05070D] sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filtered.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#0B1739]/15 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div>
                  <div className="relative h-56 overflow-hidden bg-[#05070D]">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="font-mono-tech absolute top-4 left-4 rounded-full bg-[#05070D]/85 px-3 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                      {post.category}
                    </span>
                  </div>

                  <div className="p-6">
                    <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#0B1739]/55 uppercase">
                      {post.readTime}
                    </p>
                    <h2 className="font-display mt-2 text-2xl font-bold text-[#05070D]">
                      {post.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#0B1739]/75">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#05070D] uppercase hover:gap-3 cursor-pointer"
                  >
                    Read story
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Article Reader Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070D]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#0B1739]/20 bg-white p-6 text-[#05070D] shadow-2xl sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono-tech rounded-full bg-[#0B1739] px-3 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                {activePost.category}
              </span>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="text-xs font-bold tracking-wider text-[#0B1739]/70 uppercase hover:text-[#05070D] cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <h2 className="font-display mt-4 text-2xl font-bold sm:text-3xl">
              {activePost.title}
            </h2>

            <img
              src={activePost.image}
              alt={activePost.title}
              className="mt-5 h-60 w-full rounded-xl object-cover"
            />

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#0B1739]/85 sm:text-base">
              {activePost.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
