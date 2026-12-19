import { useMemo, useState } from 'react';
import { Play, Search } from 'lucide-react';
import type { PreviewLang } from './PreviewCommerceViews';

export interface PreviewArticle {
  slug: string;
  title: string;
  titleBn: string;
  excerpt: string;
  category: string;
  categoryLabel: string;
  readingTimeMinutes: number;
  coverImage: string;
  coverAlt: string;
  sections: Array<{ heading?: string; text: string }>;
  relatedProductSlugs: string[];
  disclaimer?: string;
}

export interface PreviewVideo {
  slug: string;
  title: string;
  titleBn: string;
  description: string;
  category: string;
  categoryLabel: string;
  format: 'landscape' | 'short';
  duration: string;
  thumbnail: string;
  relatedProductSlugs: string[];
}

export const PREVIEW_ARTICLE_CATEGORIES = [
  { slug: 'parenting-tips', label: 'Parenting Tips', labelBn: 'অভিভাবকত্বের টিপস' },
  { slug: 'newborn-care', label: 'Newborn Care', labelBn: 'নবজাতকের যত্ন' },
  { slug: 'baby-care', label: 'Baby Care', labelBn: 'শিশুর যত্ন' },
  { slug: 'child-development', label: 'Child Development', labelBn: 'শিশুর বিকাশ' },
  { slug: 'learning-activities', label: 'Learning Activities', labelBn: 'শেখার কার্যক্রম' },
  { slug: 'buying-guides', label: 'Buying Guides', labelBn: 'কেনার গাইড' },
];

export const PREVIEW_VIDEO_CATEGORIES = [
  { slug: 'demonstrations', label: 'Demonstrations', labelBn: 'পণ্যের ব্যবহার' },
  { slug: 'reviews', label: 'Reviews', labelBn: 'রিভিউ' },
  { slug: 'tutorials', label: 'Tutorials', labelBn: 'টিউটোরিয়াল' },
  { slug: 'showcases', label: 'Showcases', labelBn: 'কালেকশন প্রদর্শনী' },
  { slug: 'parenting-guides', label: 'Parenting Guides', labelBn: 'অভিভাবক গাইড' },
];

export const PREVIEW_ARTICLES: PreviewArticle[] = [
  {
    slug: 'choosing-breathable-muslin-swaddles',
    title: 'Choosing Breathable Cotton Muslin for Warm Weather',
    titleBn: 'গরমের আবহাওয়ায় আরামদায়ক মসলিন সোয়াডল বাছাই',
    excerpt: 'Practical fabric weight, weave, and washing notes for families in Bangladesh’s humid months.',
    category: 'newborn-care',
    categoryLabel: 'Newborn Care',
    readingTimeMinutes: 4,
    coverImage: '/src/assets/images/infant_cotton_swaddle_1797659423311.jpg',
    coverAlt: 'Folded organic cotton muslin swaddle blankets',
    sections: [
      {
        heading: 'Look for an open, breathable weave',
        text: 'Single- or double-layer organic cotton muslin allows air circulation during warm afternoons and humid evenings. Heavy synthetic blends tend to trap warmth quickly.',
      },
      {
        heading: 'Care and softening',
        text: 'Pre-wash new cotton wraps in cool water with mild fragrance-free detergent. Natural muslin grows softer after the first few washes while keeping its shape.',
      },
    ],
    relatedProductSlugs: ['organic-muslin-swaddle-set'],
    disclaimer:
      'General informational sample article only. Always consult a qualified pediatrician for newborn health or safe-sleep questions.',
  },
  {
    slug: 'calm-sensory-play-at-home',
    title: 'Setting Up Calm Sensory Play Corners at Home',
    titleBn: 'ঘরে শান্ত সেন্সরি খেলার জায়গা তৈরি',
    excerpt: 'How fewer, well-chosen textures help toddlers stay engaged without visual clutter.',
    category: 'learning-activities',
    categoryLabel: 'Learning Activities',
    readingTimeMinutes: 5,
    coverImage: '/src/assets/images/special_sensory_kit_1797659425224.jpg',
    coverAlt: 'Textured sensory fabric squares and silicone arches',
    sections: [
      {
        heading: 'Rotate three to four items at a time',
        text: 'Offering a small set of contrasting textures—such as soft knit cotton, smooth wood, and matte silicone—invites unhurried exploration.',
      },
      {
        heading: 'Keep lighting and color balanced',
        text: 'Natural daylight and muted surfaces let children focus on shape, grip, and sound rather than competing bright screens or flashing lights.',
      },
    ],
    relatedProductSlugs: ['tactile-sensory-play-kit', 'beechwood-rattle-knit-bunny'],
  },
  {
    slug: 'packing-a-light-family-daypack',
    title: 'Packing a Lightweight Daypack for Short Outings',
    titleBn: 'ছোট ভ্রমণের জন্য হালকা ডে-প্যাক গোছানো',
    excerpt: 'A calm, minimalist checklist so every outing feels manageable instead of overpacked.',
    category: 'buying-guides',
    categoryLabel: 'Buying Guides',
    readingTimeMinutes: 3,
    coverImage: '/src/assets/images/kids_canvas_backpack_1797659420915.jpg',
    coverAlt: 'Muted spruce canvas daypack with cotton straps',
    sections: [
      {
        heading: 'Prioritize strap comfort and easy pockets',
        text: 'Look for wide cotton straps, washable linings, and one quick-access outer pocket for tissues or a spare muslin cloth.',
      },
    ],
    relatedProductSlugs: ['organic-canvas-daypack'],
  },
];

export const PREVIEW_VIDEOS: PreviewVideo[] = [
  {
    slug: 'gentle-muslin-swaddle-guide',
    title: 'Gentle Muslin Swaddle Folding Demonstration',
    titleBn: 'মসলিন সোয়াডল ভাঁজ করার সহজ নির্দেশনা',
    description: 'Calm step-by-step walkthrough showing fabric drape, breathability, and easy corner tucking.',
    category: 'demonstrations',
    categoryLabel: 'Demonstrations',
    format: 'landscape',
    duration: '3:05',
    thumbnail: '/src/assets/images/infant_cotton_swaddle_1797659423311.jpg',
    relatedProductSlugs: ['organic-muslin-swaddle-set'],
  },
  {
    slug: 'inside-organic-canvas-daypack',
    title: 'Inside the Organic Canvas Daypack',
    titleBn: 'অর্গানিক ক্যানভাস ডে-প্যাকের ভেতরের অংশ',
    description: 'Vertical short clip highlighting pocket depth, zipper smoothness, and child-sized straps.',
    category: 'showcases',
    categoryLabel: 'Showcases',
    format: 'short',
    duration: '0:52',
    thumbnail: '/src/assets/images/kids_canvas_backpack_1797659420915.jpg',
    relatedProductSlugs: ['organic-canvas-daypack'],
  },
  {
    slug: 'natural-wood-rattle-overview',
    title: 'Beechwood Rattle & Knit Bunny Texture Tour',
    titleBn: 'বিচউড র‍্যাটল ও নিট বানি টেক্সচার পরিচিতি',
    description: 'Close-up overview of unfinished beechwood finish and soft knitted cotton comforter.',
    category: 'reviews',
    categoryLabel: 'Reviews',
    format: 'landscape',
    duration: '2:18',
    thumbnail: '/src/assets/images/baby_wooden_rattle_1797659424518.jpg',
    relatedProductSlugs: ['beechwood-rattle-knit-bunny'],
  },
];

export function PreviewParentsHubView({
  lang,
  onNavigate,
}: {
  lang: PreviewLang;
  onNavigate: (href: string) => void;
}) {
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PREVIEW_ARTICLES.filter((a) => {
      if (category && a.category !== category) return false;
      if (q && !`${a.title} ${a.titleBn} ${a.excerpt}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">Interactive preview · Sample fixtures only</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {lang === 'bn' ? 'অভিভাবক কর্নার' : 'Parents'}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            {lang === 'bn'
              ? 'নবজাতক ও শিশুর যত্ন, বিকাশ, শেখার কার্যক্রম এবং কেনার গাইড।'
              : 'Practical reading on newborn care, child development, learning activities, and buying guides.'}
          </p>
        </div>
        <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'article' : 'articles'}
        </p>
      </header>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`text-sm cursor-pointer ${
              !category
                ? 'font-semibold text-[var(--color-accent)] underline decoration-2 underline-offset-8'
                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
            }`}
          >
            {lang === 'bn' ? 'সব বিষয়' : 'All topics'}
          </button>
          {PREVIEW_ARTICLE_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`text-sm cursor-pointer ${
                category === cat.slug
                  ? 'font-semibold text-[var(--color-accent)] underline decoration-2 underline-offset-8'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
              }`}
            >
              {lang === 'bn' ? cat.labelBn : cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'bn' ? 'গাইড খুঁজুন...' : 'Search guides...'}
            className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] pr-3 pl-9 text-sm"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mx-auto mt-10 max-w-xl rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-10 text-center">
          <h2 className="font-display text-2xl font-semibold">No matching articles</h2>
          <button
            type="button"
            onClick={() => {
              setCategory('');
              setQuery('');
            }}
            className="mt-5 min-h-[40px] rounded-md bg-[var(--color-accent)] px-4 text-sm font-medium text-white cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <button
              key={article.slug}
              type="button"
              onClick={() => onNavigate(`/parents/${article.slug}`)}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-left transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--color-surface-subtle)]">
                <img
                  src={article.coverImage}
                  alt={article.coverAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                  {article.categoryLabel} · {article.readingTimeMinutes} min read · Sample fixture
                </p>
                <h2 className="mt-2 font-display text-xl font-semibold leading-snug text-[var(--color-ink)]">
                  {lang === 'bn' ? article.titleBn : article.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                  {article.excerpt}
                </p>
                <span className="mt-auto pt-4 text-xs font-medium text-[var(--color-accent)]">
                  Read guide →
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function PreviewArticleDetailView({
  article,
  lang,
  onNavigate,
}: {
  article: PreviewArticle;
  lang: PreviewLang;
  onNavigate: (href: string) => void;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-16">
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
        <button type="button" onClick={() => onNavigate('/parents')} className="hover:text-[var(--color-ink)] cursor-pointer">
          {lang === 'bn' ? 'অভিভাবক কর্নার' : 'Parents'}
        </button>
        <span className="mx-2">/</span>
        <span aria-current="page" className="text-[var(--color-ink-secondary)]">{article.categoryLabel}</span>
      </nav>

      <header className="mt-6 border-b border-[var(--color-border)] pb-8">
        <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
          {article.categoryLabel} · {article.readingTimeMinutes} min read · Sample fixture
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === 'bn' ? article.titleBn : article.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--color-ink-secondary)]">
          {article.excerpt}
        </p>
      </header>

      <div className="mt-8 aspect-[16/10] overflow-hidden rounded-xl bg-[var(--color-surface-subtle)]">
        <img src={article.coverImage} alt={article.coverAlt} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      </div>

      <div className="mt-8 space-y-7 text-base leading-[1.75] text-[var(--color-ink-secondary)]">
        {article.sections.map((section, idx) => (
          <section key={idx} className="space-y-2.5">
            {section.heading && (
              <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                {section.heading}
              </h2>
            )}
            <p>{section.text}</p>
          </section>
        ))}
      </div>

      {article.disclaimer && (
        <aside className="mt-10 rounded-lg border border-[#bdd3e2] bg-[#eef4f8] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink)]">
          {article.disclaimer}
        </aside>
      )}

      {article.relatedProductSlugs.length > 0 && (
        <section className="mt-10 border-t border-[var(--color-border)] pt-6">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">Mentioned products</h2>
          <div className="mt-3 flex flex-wrap gap-4">
            {article.relatedProductSlugs.map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => onNavigate(`/products/${slug}`)}
                className="text-sm font-medium text-[var(--color-accent)] underline underline-offset-4 cursor-pointer"
              >
                {slug.replace(/-/g, ' ')} →
              </button>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export function PreviewVideoGalleryView({
  lang,
  onNavigate,
}: {
  lang: PreviewLang;
  onNavigate: (href: string) => void;
}) {
  const [category, setCategory] = useState('');
  const [format, setFormat] = useState('');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PREVIEW_VIDEOS.filter((v) => {
      if (category && v.category !== category) return false;
      if (format && v.format !== format) return false;
      if (q && !`${v.title} ${v.titleBn} ${v.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, format, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">Interactive preview · Sample YouTube facades</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {lang === 'bn' ? 'ভিডিও' : 'Videos'}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Product demonstrations, reviews, showcases, and vertical Shorts. YouTube embeds load only on click.
          </p>
        </div>
        <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'video' : 'videos'}
        </p>
      </header>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-3">
          <select
            aria-label="Video category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
          >
            <option value="">All categories</option>
            {PREVIEW_VIDEO_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>{lang === 'bn' ? c.labelBn : c.label}</option>
            ))}
          </select>
          <select
            aria-label="Video format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
          >
            <option value="">All formats</option>
            <option value="landscape">Landscape (16:9)</option>
            <option value="short">Vertical Shorts (9:16)</option>
          </select>
        </div>
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search videos..."
            className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] pr-3 pl-9 text-sm"
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((video) => (
          <button
            key={video.slug}
            type="button"
            onClick={() => onNavigate(`/videos/${video.slug}`)}
            className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-left transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] cursor-pointer"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-[var(--color-surface-subtle)]">
              <img
                src={video.thumbnail}
                alt={video.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16201f]/75 via-[#16201f]/20 to-transparent" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[var(--color-accent)] shadow-sm">
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </span>
              </span>
              <span className="absolute right-3 bottom-3 rounded bg-[#16201f]/85 px-2 py-0.5 font-mono-code text-[11px] text-white tabular-nums">
                {video.format === 'short' ? 'Short' : '16:9'} · {video.duration}
              </span>
            </div>
            <div className="p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">{video.categoryLabel} · Sample fixture</p>
              <h2 className="mt-1.5 text-[15px] font-semibold text-[var(--color-ink)]">
                {lang === 'bn' ? video.titleBn : video.title}
              </h2>
              <p className="mt-1.5 line-clamp-2 text-xs text-[var(--color-ink-secondary)]">
                {video.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PreviewVideoDetailView({
  video,
  lang,
  onNavigate,
}: {
  video: PreviewVideo;
  lang: PreviewLang;
  onNavigate: (href: string) => void;
}) {
  const [activated, setActivated] = useState(false);
  const isShort = video.format === 'short';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
        <button type="button" onClick={() => onNavigate('/videos')} className="hover:text-[var(--color-ink)] cursor-pointer">
          {lang === 'bn' ? 'ভিডিও' : 'Videos'}
        </button>
        <span className="mx-2">/</span>
        <span aria-current="page" className="text-[var(--color-ink-secondary)]">{video.categoryLabel}</span>
      </nav>

      <div className="mt-6">
        <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
          {video.categoryLabel} · {isShort ? 'Vertical Short (9:16)' : 'Landscape (16:9)'} · {video.duration} · Sample fixture
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === 'bn' ? video.titleBn : video.title}
        </h1>
      </div>

      <div className={`mt-8 ${isShort ? 'mx-auto max-w-sm' : 'w-full'}`}>
        <div className={`relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-[#16201f] ${isShort ? 'aspect-[9/16]' : 'aspect-video'}`}>
          {activated ? (
            <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-white">
              <p className="font-mono-code text-xs text-white/75">youtube-nocookie.com facade</p>
              <p className="mt-2 max-w-sm text-sm text-white/90">
                In the live Next.js app, clicking play loads the verified privacy-enhanced YouTube embed for this video.
              </p>
              <button
                type="button"
                onClick={() => setActivated(false)}
                className="mt-4 rounded-md border border-white/30 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
              >
                Reset facade
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setActivated(true)}
              className="group relative flex h-full w-full items-center justify-center cursor-pointer"
            >
              <img src={video.thumbnail} alt={video.title} referrerPolicy="no-referrer" className="h-full w-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16201f]/75 via-[#16201f]/25 to-transparent" />
              <span className="absolute flex flex-col items-center gap-3">
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white text-[var(--color-accent)] shadow-md">
                  <Play className="ml-0.5 h-7 w-7 fill-current" />
                </span>
                <span className="rounded bg-[#16201f]/80 px-3 py-1 text-xs font-medium text-white">
                  Load YouTube video
                </span>
              </span>
            </button>
          )}
        </div>
      </div>

      <p className="mt-6 max-w-3xl text-base leading-relaxed text-[var(--color-ink-secondary)]">
        {video.description}
      </p>

      {video.relatedProductSlugs.length > 0 && (
        <section className="mt-8 border-t border-[var(--color-border)] pt-6">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">Featured products</h2>
          <div className="mt-3 flex flex-wrap gap-4">
            {video.relatedProductSlugs.map((slug) => (
              <button
                key={slug}
                type="button"
                onClick={() => onNavigate(`/products/${slug}`)}
                className="text-sm font-medium text-[var(--color-accent)] underline underline-offset-4 cursor-pointer"
              >
                {slug.replace(/-/g, ' ')} →
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
