import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  PREVIEW_COLLECTIONS,
  PREVIEW_PRODUCTS,
  formatBdt,
  type PreviewProduct,
} from './data/previewCatalog';
import {
  PreviewCartView,
  PreviewCheckoutView,
  PreviewProductDetailView,
  type PreviewCartItem,
} from './components/PreviewCommerceViews';
import {
  PREVIEW_ARTICLES,
  PREVIEW_VIDEOS,
  PreviewArticleDetailView,
  PreviewParentsHubView,
  PreviewVideoDetailView,
  PreviewVideoGalleryView,
} from './components/PreviewContentViews';
import { PreviewContactView, PreviewReviewsView } from './components/PreviewTrustViews';
import { PreviewComplaintsView, PreviewReturnsView } from './components/PreviewSupportViews';
import { PreviewAdminView } from './components/PreviewAdminView';

type Lang = 'en' | 'bn';
type PreviewState = 'default' | 'loading' | 'empty' | 'error' | 'not-found';

interface NavSubItem {
  label: string;
  labelBn: string;
  href: string;
  description: string;
}

interface NavItem {
  id: string;
  label: string;
  labelBn: string;
  href: string;
  children?: NavSubItem[];
}

const PRODUCTS_DROPDOWN: NavSubItem[] = [
  {
    label: 'Shop All',
    labelBn: 'সব পণ্য',
    href: '/products/shop-all',
    description: 'Search, filter, and sort the full catalog.',
  },
  {
    label: 'New Arrivals',
    labelBn: 'নতুন পণ্য',
    href: '/products/new-arrivals',
    description: 'Sorted strictly by publication date.',
  },
  {
    label: 'Best Sellers',
    labelBn: 'সর্বাধিক বিক্রিত',
    href: '/products/best-sellers',
    description: 'Curated until qualifying order sales exist.',
  },
  {
    label: 'Bags & Accessories',
    labelBn: 'ব্যাগ ও এক্সেসরিজ',
    href: '/products/bags-and-accessories',
    description: 'Everyday carry and family accessories.',
  },
  {
    label: 'Lifestyle',
    labelBn: 'লাইফস্টাইল',
    href: '/products/lifestyle',
    description: 'Calm essentials for home and outings.',
  },
];

// Exact PRD §4.1 primary top-level navigation sequence and wording.
const PRIMARY_NAV: NavItem[] = [
  { id: 'home', label: 'Home', labelBn: 'হোম', href: '/' },
  {
    id: 'products',
    label: 'Products',
    labelBn: 'পণ্যসমূহ',
    href: '/products',
    children: PRODUCTS_DROPDOWN,
  },
  { id: 'offers', label: 'Offers/Discount', labelBn: 'অফার/ছাড়', href: '/offers' },
  { id: 'trending', label: 'Trending', labelBn: 'ট্রেন্ডিং', href: '/trending' },
  { id: 'infant', label: 'Infant', labelBn: 'নবজাতক', href: '/infant' },
  { id: 'baby', label: 'Baby', labelBn: 'শিশু', href: '/baby' },
  { id: 'boys', label: 'Boys', labelBn: 'ছেলে শিশু', href: '/boys' },
  { id: 'girls', label: 'Girls', labelBn: 'মেয়ে শিশু', href: '/girls' },
  { id: 'special-child', label: 'Special Child', labelBn: 'বিশেষ চাহিদা', href: '/special-child' },
  { id: 'videos', label: 'Videos', labelBn: 'ভিডিও', href: '/videos' },
  { id: 'about', label: 'About Us.', labelBn: 'আমাদের সম্পর্কে', href: '/about' },
  { id: 'contact', label: 'Contact', labelBn: 'যোগাযোগ', href: '/contact' },
];

const SECONDARY_NAV: NavItem[] = [
  { id: 'parents', label: 'Parents', labelBn: 'অভিভাবক কর্নার', href: '/parents' },
  { id: 'reviews', label: 'Reviews', labelBn: 'রিভিউ', href: '/reviews' },
  { id: 'complaints', label: 'Complaints', labelBn: 'অভিযোগ', href: '/complaints' },
  { id: 'returns', label: 'Returns & Refunds', labelBn: 'রিটার্ন ও রিফান্ড', href: '/returns' },
];

const ROUTE_TO_COLLECTION_SLUG = new Map(PREVIEW_COLLECTIONS.map((c) => [c.route, c.slug]));

const PLACEHOLDER_META: Record<string, { section: string; title: string; description: string; slice: string }> = {
  '/admin': {
    section: 'Protected Workspace',
    title: 'Staff Admin',
    description: 'Role-protected staff sign-in and administration workflows require Better Auth.',
    slice: 'Slice 12',
  },
};

function PreviewProductCard({
  product,
  lang,
  onSelect,
}: {
  product: PreviewProduct;
  lang: Lang;
  onSelect: (slug: string) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const title = lang === 'bn' ? product.nameBn : product.name;
  const hasCompareAt =
    typeof product.compareAtPriceBdt === 'number' &&
    product.compareAtPriceBdt > product.priceBdt;

  return (
    <button
      type="button"
      onClick={() => onSelect(product.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-left transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[0_8px_24px_-12px_rgba(22,32,31,0.12)] cursor-pointer"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-subtle)]">
        {!imgError ? (
          <img
            src={product.image}
            alt={product.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center px-4 text-center text-xs text-[var(--color-ink-muted)]">
            {title}
          </div>
        )}
        {product.offerLabel && (
          <span className="absolute top-3 left-3 rounded bg-white/92 px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink)]">
            {product.offerLabel}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-[var(--color-ink-muted)]">
          {product.categoryName} · Sample fixture
        </p>
        <h3 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-[var(--color-ink)]">
          {title}
        </h3>
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span className="text-[15px] font-semibold text-[var(--color-ink)] tabular-nums">
            {formatBdt(product.priceBdt)}
          </span>
          {hasCompareAt && (
            <span className="text-xs text-[var(--color-ink-muted)] line-through tabular-nums">
              {formatBdt(product.compareAtPriceBdt!)}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [activePath, setActivePath] = useState<string>('/');
  const [previewState, setPreviewState] = useState<PreviewState>('default');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [cartItems, setCartItems] = useState<PreviewCartItem[]>([]);
  const [shopQuery, setShopQuery] = useState('');
  const [shopCategory, setShopCategory] = useState('');
  const [shopCollection, setShopCollection] = useState('');
  const [shopMinPrice, setShopMinPrice] = useState('');
  const [shopMaxPrice, setShopMaxPrice] = useState('');
  const [shopOnOffer, setShopOnOffer] = useState(false);
  const [shopSort, setShopSort] = useState<'newest' | 'price_asc' | 'price_desc' | 'name_asc'>('newest');
  const [shopFiltersOpen, setShopFiltersOpen] = useState(false);

  const dropdownRef = useRef<HTMLLIElement | null>(null);
  const dropdownButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (dropdownOpen) {
          setDropdownOpen(false);
          dropdownButtonRef.current?.focus();
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          menuButtonRef.current?.focus();
        }
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [dropdownOpen, mobileMenuOpen]);

  useEffect(() => {
    if (mobileMenuOpen) {
      drawerCloseRef.current?.focus();
    }
  }, [mobileMenuOpen]);

  function navigate(href: string) {
    setActivePath(href);
    setPreviewState('default');
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function addToBag(product: PreviewProduct, qty: number) {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.slug === product.slug);
      if (existing) {
        return prev.map((item) =>
          item.slug === product.slug
            ? { ...item, quantity: Math.min(20, item.quantity + qty) }
            : item,
        );
      }
      return [
        ...prev,
        {
          slug: product.slug,
          name: product.name,
          nameBn: product.nameBn,
          priceBdt: product.priceBdt,
          image: product.image,
          alt: product.alt,
          quantity: Math.min(20, qty),
        },
      ];
    });
  }

  function updateCartQty(slug: string, qty: number) {
    setCartItems((prev) =>
      prev.map((item) =>
        item.slug === slug ? { ...item, quantity: Math.min(20, Math.max(1, qty)) } : item,
      ),
    );
  }

  function removeFromCart(slug: string) {
    setCartItems((prev) => prev.filter((item) => item.slug !== slug));
  }

  function clearCart() {
    setCartItems([]);
  }

  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  function isActive(href: string) {
    if (href === '/') return activePath === '/';
    return activePath === href || activePath.startsWith(`${href}/`);
  }

  function labelFor(item: { label: string; labelBn: string }) {
    return lang === 'bn' ? item.labelBn : item.label;
  }

  const collectionSlug = ROUTE_TO_COLLECTION_SLUG.get(activePath);
  const activeCollection = collectionSlug
    ? PREVIEW_COLLECTIONS.find((c) => c.slug === collectionSlug)
    : null;
  const collectionProducts = activeCollection
    ? PREVIEW_PRODUCTS.filter((p) => p.collections.includes(activeCollection.slug))
    : [];
  const newArrivalsProducts = [...PREVIEW_PRODUCTS].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
  const bestSellersProducts = PREVIEW_PRODUCTS.filter((p) => p.isCuratedBestSeller);
  const placeholderInfo = PLACEHOLDER_META[activePath];
  const productDetailSlug = activePath.startsWith('/products/')
    ? activePath.slice('/products/'.length)
    : null;
  const detailProduct = productDetailSlug
    ? PREVIEW_PRODUCTS.find((p) => p.slug === productDetailSlug) || null
    : null;
  const articleDetailSlug = activePath.startsWith('/parents/')
    ? activePath.slice('/parents/'.length)
    : null;
  const detailArticle = articleDetailSlug
    ? PREVIEW_ARTICLES.find((a) => a.slug === articleDetailSlug) || null
    : null;
  const videoDetailSlug = activePath.startsWith('/videos/')
    ? activePath.slice('/videos/'.length)
    : null;
  const detailVideo = videoDetailSlug
    ? PREVIEW_VIDEOS.find((v) => v.slug === videoDetailSlug) || null
    : null;

  const previewCategories = useMemo(
    () => Array.from(new Set(PREVIEW_PRODUCTS.map((p) => p.categoryName))).sort(),
    [],
  );

  const shopPriceError = useMemo(() => {
    const min = shopMinPrice.trim() === '' ? null : Number(shopMinPrice);
    const max = shopMaxPrice.trim() === '' ? null : Number(shopMaxPrice);
    if (min !== null && (!Number.isFinite(min) || min < 0)) return 'Minimum price must be 0 or greater.';
    if (max !== null && (!Number.isFinite(max) || max < 0)) return 'Maximum price must be 0 or greater.';
    if (min !== null && max !== null && min > max) return 'Maximum price must be greater than or equal to minimum price.';
    return '';
  }, [shopMinPrice, shopMaxPrice]);

  const shopFilteredProducts = useMemo(() => {
    if (shopPriceError) return [];
    const q = shopQuery.trim().toLowerCase();
    const min = shopMinPrice.trim() === '' ? null : Number(shopMinPrice);
    const max = shopMaxPrice.trim() === '' ? null : Number(shopMaxPrice);

    const filtered = PREVIEW_PRODUCTS.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.nameBn} ${p.shortDescription} ${p.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (shopCategory && p.categoryName !== shopCategory) return false;
      if (shopCollection && !p.collections.includes(shopCollection)) return false;
      if (min !== null && p.priceBdt < min) return false;
      if (max !== null && p.priceBdt > max) return false;
      if (shopOnOffer && !(p.offerLabel || (p.compareAtPriceBdt && p.compareAtPriceBdt > p.priceBdt))) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (shopSort === 'price_asc') return a.priceBdt - b.priceBdt;
      if (shopSort === 'price_desc') return b.priceBdt - a.priceBdt;
      if (shopSort === 'name_asc') return a.name.localeCompare(b.name);
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
  }, [shopQuery, shopCategory, shopCollection, shopMinPrice, shopMaxPrice, shopOnOffer, shopSort, shopPriceError]);

  const hasShopFilters = Boolean(
    shopQuery.trim() ||
      shopCategory ||
      shopCollection ||
      shopMinPrice.trim() ||
      shopMaxPrice.trim() ||
      shopOnOffer ||
      shopSort !== 'newest',
  );

  function clearShopFilters() {
    setShopQuery('');
    setShopCategory('');
    setShopCollection('');
    setShopMinPrice('');
    setShopMaxPrice('');
    setShopOnOffer(false);
    setShopSort('newest');
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {/* Slim top utility band (desktop) */}
      <div className="hidden lg:block border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
        <div className="mx-auto flex h-11 max-w-7xl items-center justify-between gap-8 px-8">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Enso Curates
          </button>

          <div className="flex items-center gap-6 text-[13px] text-[var(--color-ink-secondary)]">
            {SECONDARY_NAV.slice(0, 2).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.href)}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[var(--color-ink)] cursor-pointer ${
                  isActive(item.href) ? 'font-medium text-[var(--color-accent)]' : ''
                }`}
              >
                {labelFor(item)}
              </button>
            ))}

            <button
              type="button"
              onClick={() => navigate('/cart')}
              aria-current={isActive('/cart') ? 'page' : undefined}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[var(--color-ink)] cursor-pointer ${
                isActive('/cart') ? 'font-medium text-[var(--color-accent)]' : ''
              }`}
            >
              {lang === 'bn' ? 'ব্যাগ' : 'Bag'}
              {cartItemCount > 0 && (
                <span className="ml-1 font-mono-code text-xs tabular-nums">({cartItemCount})</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang((c) => (c === 'en' ? 'bn' : 'en'))}
              className="rounded-md border border-[var(--color-border)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'en' ? 'বাংলা' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* Primary sticky horizontal navigation (exact PRD §4.1 sequence) */}
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-canvas)]/95 backdrop-blur-sm">
        <nav
          aria-label="Primary"
          className="mx-auto hidden h-[52px] max-w-7xl items-center justify-between px-8 lg:flex"
        >
          <ul className="flex w-full items-center justify-between gap-3 xl:gap-5">
            {PRIMARY_NAV.map((item) => {
              const active = isActive(item.href);

              if (item.children) {
                return (
                  <li key={item.id} ref={dropdownRef} className="relative shrink-0">
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => navigate(item.href)}
                        aria-current={active ? 'page' : undefined}
                        className={`relative py-3 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'text-[var(--color-accent)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[var(--color-accent)]'
                            : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                        }`}
                      >
                        {labelFor(item)}
                      </button>
                      <button
                        ref={dropdownButtonRef}
                        type="button"
                        aria-expanded={dropdownOpen}
                        aria-haspopup="menu"
                        aria-label="Toggle Products menu"
                        onClick={() => setDropdownOpen((o) => !o)}
                        className="inline-flex h-7 w-6 items-center justify-center rounded text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)] cursor-pointer"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-150 ${
                            dropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {dropdownOpen && (
                      <div
                        role="menu"
                        aria-label="Products collections"
                        className="absolute top-full left-0 mt-1 w-72 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-2 shadow-[var(--shadow-dropdown)]"
                      >
                        {PRODUCTS_DROPDOWN.map((sub) => (
                          <button
                            key={sub.href}
                            type="button"
                            role="menuitem"
                            onClick={() => navigate(sub.href)}
                            className={`block w-full rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                              isActive(sub.href)
                                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                                : 'text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
                            }`}
                          >
                            <div className="text-sm font-medium">{labelFor(sub)}</div>
                            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                              {sub.description}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </li>
                );
              }

              return (
                <li key={item.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate(item.href)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative block py-3 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[var(--color-accent)] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[var(--color-accent)]'
                        : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {labelFor(item)}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile sticky header (56px) */}
        <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-display text-lg font-semibold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Enso Curates
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="inline-flex h-11 items-center rounded-md border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-ink)] whitespace-nowrap cursor-pointer"
            >
              {lang === 'bn' ? 'ব্যাগ' : 'Bag'}
              {cartItemCount > 0 && (
                <span className="ml-1 font-mono-code tabular-nums">({cartItemCount})</span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setLang((c) => (c === 'en' ? 'bn' : 'en'))}
              className="inline-flex h-11 items-center rounded-md border border-[var(--color-border)] px-3 text-xs font-medium text-[var(--color-ink)] whitespace-nowrap cursor-pointer"
            >
              {lang === 'en' ? 'বাং' : 'EN'}
            </button>
            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Site navigation">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => {
              setMobileMenuOpen(false);
              menuButtonRef.current?.focus();
            }}
            className="fixed inset-0 bg-[#16201f]/40"
          />

          <div className="fixed top-0 right-0 flex h-full w-full max-w-xs flex-col border-l border-[var(--color-border)] bg-[var(--color-canvas)] shadow-[var(--shadow-dropdown)]">
            <div className="flex h-14 items-center justify-between border-b border-[var(--color-border)] px-4">
              <span className="font-display text-lg font-semibold text-[var(--color-ink)]">
                Enso Curates
              </span>
              <button
                ref={drawerCloseRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => {
                  setMobileMenuOpen(false);
                  menuButtonRef.current?.focus();
                }}
                className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile primary" className="flex-1 overflow-y-auto px-4 py-4">
              <ul className="space-y-1">
                {PRIMARY_NAV.map((item) => {
                  const active = isActive(item.href);
                  if (item.children) {
                    return (
                      <li key={item.id}>
                        <div className="flex items-center">
                          <button
                            type="button"
                            onClick={() => navigate(item.href)}
                            className={`flex h-11 flex-1 items-center rounded-md px-3 text-left text-[15px] font-medium ${
                              active
                                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                                : 'text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
                            }`}
                          >
                            {labelFor(item)}
                          </button>
                          <button
                            type="button"
                            aria-expanded={mobileProductsOpen}
                            aria-label="Expand Products links"
                            onClick={() => setMobileProductsOpen((o) => !o)}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)]"
                          >
                            <ChevronDown
                              className={`h-4 w-4 transition-transform duration-150 ${
                                mobileProductsOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </div>
                        {mobileProductsOpen && (
                          <ul className="mt-1 space-y-1 border-t border-[var(--color-border)] pt-1 pl-4">
                            {PRODUCTS_DROPDOWN.map((sub) => (
                              <li key={sub.href}>
                                <button
                                  type="button"
                                  onClick={() => navigate(sub.href)}
                                  className={`flex h-10 w-full items-center rounded-md px-3 text-left text-sm ${
                                    isActive(sub.href)
                                      ? 'bg-[var(--color-accent-soft)] font-medium text-[var(--color-accent)]'
                                      : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)]'
                                  }`}
                                >
                                  {labelFor(sub)}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  }
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => navigate(item.href)}
                        className={`flex h-11 w-full items-center rounded-md px-3 text-left text-[15px] font-medium ${
                          active
                            ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                            : 'text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
                        }`}
                      >
                        {labelFor(item)}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 border-t border-[var(--color-border)] pt-4">
                <p className="px-3 text-xs font-medium text-[var(--color-ink-muted)]">
                  Guides &amp; Support
                </p>
                <ul className="mt-2 space-y-1">
                  {SECONDARY_NAV.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => navigate(item.href)}
                        className="flex h-10 w-full items-center rounded-md px-3 text-left text-sm text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)]"
                      >
                        {labelFor(item)}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Main content */}
      <main id="main-content" className="flex-1">
        {previewState === 'loading' ? (
          <div role="status" aria-busy="true" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="h-8 w-56 rounded-md bg-[var(--color-surface-muted)]" />
            <div className="mt-3 h-4 w-80 max-w-full rounded-md bg-[var(--color-surface-muted)]" />
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-[var(--color-border)]">
                  <div className="aspect-[4/3] bg-[var(--color-surface-muted)]" />
                  <div className="space-y-2.5 p-4">
                    <div className="h-3 w-24 rounded bg-[var(--color-surface-muted)]" />
                    <div className="h-5 w-3/4 rounded bg-[var(--color-surface-muted)]" />
                    <div className="h-4 w-20 rounded bg-[var(--color-surface-muted)]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : previewState === 'empty' ? (
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-xl flex-col items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-6 py-12 text-center">
              <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                No published products in this collection yet
              </h2>
              <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                Products appear here once approved and published from the catalog database.
              </p>
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="mt-6 min-h-[42px] rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
              >
                Browse all collections
              </button>
            </div>
          </div>
        ) : previewState === 'error' ? (
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div
              role="alert"
              className="mx-auto max-w-xl rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-semibold text-[var(--color-error)]">
                Unable to load products
              </h2>
              <p className="mt-2 text-sm text-[var(--color-ink)]">
                Catalog data is temporarily unavailable. Please try again shortly.
              </p>
              <p className="mt-3 font-mono-code text-xs text-[var(--color-ink-secondary)]">
                Request ID: req_example_503
              </p>
              <button
                type="button"
                onClick={() => setPreviewState('default')}
                className="mt-5 min-h-[42px] rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
              >
                Try again
              </button>
            </div>
          </div>
        ) : previewState === 'not-found' ? (
          <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
            <p className="font-mono-code text-xs text-[var(--color-ink-muted)]">404</p>
            <h1 className="mt-3 font-display text-3xl font-semibold text-[var(--color-ink)]">
              Collection not found
            </h1>
            <p className="mt-3 text-sm text-[var(--color-ink-secondary)]">
              The collection you requested does not exist or is not published yet.
            </p>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="mt-8 min-h-[42px] rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
            >
              View Products
            </button>
          </div>
        ) : activePath === '/' ? (
          <>
            {/* Editorial split hero */}
            <section className="border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
              <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
                <div className="flex flex-col justify-center lg:col-span-6">
                  <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                    Bangladesh · English &amp; বাংলা · BDT (৳)
                  </p>
                  <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-5xl [text-wrap:balance]">
                    {lang === 'bn'
                      ? 'ক্রমবর্ধমান পরিবারের জন্য শান্ত ও যত্নে নির্বাচিত প্রয়োজনীয় পণ্য।'
                      : 'Calm, considered essentials for growing families.'}
                  </h1>
                  <p className="mt-5 max-w-lg text-base leading-relaxed text-[var(--color-ink-secondary)]">
                    {lang === 'bn'
                      ? 'এনসো কিউরেটস-এ নবজাতক, শিশু ও কিশোরদের পণ্যের সাথে থাকছে অভিভাবকদের গাইড, পণ্যের ভিডিও, যাচাইকৃত রিভিউ এবং নিরাপদ সাপোর্ট সেবা।'
                      : 'Thoughtfully curated infant, baby, and children’s essentials paired with parenting guides, product videos, genuine reviews, and clear support.'}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-5">
                    <button
                      type="button"
                      onClick={() => navigate('/products')}
                      className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--color-accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] cursor-pointer"
                    >
                      {lang === 'bn' ? 'কালেকশন দেখুন' : 'Explore Collections'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/products/new-arrivals')}
                      className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--color-ink)] underline-offset-4 hover:underline cursor-pointer"
                    >
                      {lang === 'bn' ? 'নতুন পণ্য' : 'New Arrivals'}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[var(--color-surface-subtle)] lg:h-full">
                    <img
                      src="/src/assets/images/infant_cotton_swaddle_1797659423311.jpg"
                      alt="Organic muslin cotton baby swaddle blankets in soft sage green and off-white"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Featured curated grid */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                    Curated preview · Sample fixtures only
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                    {lang === 'bn' ? 'নির্বাচিত পণ্যসমূহ' : 'Featured Collection'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/products/best-sellers')}
                  className="text-sm font-medium text-[var(--color-accent)] underline-offset-4 hover:underline cursor-pointer"
                >
                  View Best Sellers (Curated)
                </button>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {PREVIEW_PRODUCTS.map((product) => (
                  <PreviewProductCard
                    key={product.id}
                    product={product}
                    lang={lang}
                    onSelect={(slug) => navigate(`/products/${slug}`)}
                  />
                ))}
              </div>
            </section>

            {/* Collections strip */}
            <section className="border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
              <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
                <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                  Shop by Collection
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {PREVIEW_COLLECTIONS.filter((c) => c.group === 'primary').slice(2).map((col) => {
                    const count = PREVIEW_PRODUCTS.filter((p) => p.collections.includes(col.slug)).length;
                    return (
                      <button
                        key={col.slug}
                        type="button"
                        onClick={() => navigate(col.route)}
                        className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-5 text-left transition-colors hover:border-[var(--color-accent)] cursor-pointer"
                      >
                        <div>
                          <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                            {count} sample {count === 1 ? 'item' : 'items'}
                          </p>
                          <h3 className="mt-1 font-display text-xl font-semibold text-[var(--color-ink)]">
                            {lang === 'bn' ? col.titleBn : col.title}
                          </h3>
                          <p className="mt-1.5 text-sm text-[var(--color-ink-secondary)]">
                            {col.description}
                          </p>
                        </div>
                        <span className="mt-5 text-xs font-medium text-[var(--color-accent)]">
                          Explore →
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        ) : activePath === '/products' ? (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
              <button type="button" onClick={() => navigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">
                Home
              </button>
              <span className="mx-2" aria-hidden="true">/</span>
              <span aria-current="page" className="text-[var(--color-ink-secondary)]">Products</span>
            </nav>

            <header className="mt-6 max-w-2xl border-b border-[var(--color-border)] pb-8">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                Products
              </h1>
              <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
                Explore collections, New Arrivals, and curated Best Sellers. Preview uses labeled sample fixtures;
                the Next.js client reads live data from the Express API.
              </p>
            </header>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { href: '/products/shop-all', title: 'Shop All', desc: 'Search, filter, and sort published items.' },
                { href: '/products/new-arrivals', title: 'New Arrivals', desc: 'Ordered by publication date.' },
                { href: '/products/best-sellers', title: 'Best Sellers', desc: 'Labeled curated until real sales exist.' },
              ].map((entry) => (
                <button
                  key={entry.href}
                  type="button"
                  onClick={() => navigate(entry.href)}
                  className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 text-left transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-canvas)] cursor-pointer"
                >
                  <div>
                    <h2 className="text-base font-semibold text-[var(--color-ink)]">{entry.title}</h2>
                    <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">{entry.desc}</p>
                  </div>
                  <span className="mt-5 text-xs font-medium text-[var(--color-accent)]">Explore →</span>
                </button>
              ))}
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {PREVIEW_COLLECTIONS.map((col) => {
                const count = PREVIEW_PRODUCTS.filter((p) => p.collections.includes(col.slug)).length;
                return (
                  <button
                    key={col.slug}
                    type="button"
                    onClick={() => navigate(col.route)}
                    className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6 text-left transition-colors hover:border-[var(--color-accent)] cursor-pointer"
                  >
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                        {count} sample {count === 1 ? 'item' : 'items'}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[var(--color-ink)]">
                        {lang === 'bn' ? col.titleBn : col.title}
                      </h3>
                      <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">{col.description}</p>
                    </div>
                    <span className="mt-6 text-xs font-medium text-[var(--color-accent)]">View collection →</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : activePath === '/products/shop-all' ? (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
              <button type="button" onClick={() => navigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">
                {lang === 'bn' ? 'হোম' : 'Home'}
              </button>
              <span className="mx-2">/</span>
              <button type="button" onClick={() => navigate('/products')} className="hover:text-[var(--color-ink)] cursor-pointer">
                {lang === 'bn' ? 'পণ্যসমূহ' : 'Products'}
              </button>
              <span className="mx-2">/</span>
              <span aria-current="page" className="text-[var(--color-ink-secondary)]">
                {lang === 'bn' ? 'সব পণ্য' : 'Shop All'}
              </span>
            </nav>

            <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                  Interactive preview · Sample fixtures only
                </p>
                <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                  {lang === 'bn' ? 'সব পণ্য' : 'Shop All'}
                </h1>
                <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
                  {lang === 'bn'
                    ? 'প্রকাশিত সব পণ্য খুঁজুন, ফিল্টার করুন এবং সাজিয়ে দেখুন।'
                    : 'Search, filter, and sort across curated essentials. Live Next.js Shop All syncs all filters to URL query parameters.'}
                </p>
              </div>
              <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums shrink-0">
                {shopFilteredProducts.length} {shopFilteredProducts.length === 1 ? 'result' : 'results'}
              </p>
            </header>

            <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <label htmlFor="preview-shop-search" className="sr-only">
                  {lang === 'bn' ? 'পণ্য খুঁজুন' : 'Search products'}
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
                />
                <input
                  id="preview-shop-search"
                  type="search"
                  maxLength={80}
                  value={shopQuery}
                  onChange={(e) => setShopQuery(e.target.value)}
                  placeholder={lang === 'bn' ? 'নাম বা বিবরণ দিয়ে খুঁজুন...' : 'Search by name or description...'}
                  className="h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] pr-3 pl-9 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  aria-expanded={shopFiltersOpen}
                  aria-controls="preview-shop-filters"
                  onClick={() => setShopFiltersOpen((o) => !o)}
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3.5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] lg:hidden cursor-pointer"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  {lang === 'bn' ? 'ফিল্টার' : 'Filters'}
                </button>

                <div className="flex items-center gap-2">
                  <label htmlFor="preview-shop-sort" className="text-xs font-medium text-[var(--color-ink-secondary)] whitespace-nowrap">
                    {lang === 'bn' ? 'সাজান' : 'Sort'}
                  </label>
                  <select
                    id="preview-shop-sort"
                    value={shopSort}
                    onChange={(e) => setShopSort(e.target.value as typeof shopSort)}
                    className="h-11 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
                  >
                    <option value="newest">{lang === 'bn' ? 'নতুন আগে' : 'Newest first'}</option>
                    <option value="price_asc">{lang === 'bn' ? 'দাম: কম থেকে বেশি' : 'Price: low to high'}</option>
                    <option value="price_desc">{lang === 'bn' ? 'দাম: বেশি থেকে কম' : 'Price: high to low'}</option>
                    <option value="name_asc">{lang === 'bn' ? 'নাম: A থেকে Z' : 'Name: A to Z'}</option>
                  </select>
                </div>

                {hasShopFilters && (
                  <button
                    type="button"
                    onClick={clearShopFilters}
                    className="inline-flex h-11 items-center px-2 text-sm font-medium text-[var(--color-accent)] underline-offset-4 hover:underline cursor-pointer"
                  >
                    {lang === 'bn' ? 'সব ফিল্টার মুছুন' : 'Clear filters'}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <aside
                id="preview-shop-filters"
                aria-label="Catalog filters"
                className={`${shopFiltersOpen ? 'block' : 'hidden'} lg:col-span-3 lg:block`}
              >
                <div className="space-y-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5">
                  <div>
                    <label htmlFor="preview-filter-collection" className="block text-xs font-semibold text-[var(--color-ink)]">
                      {lang === 'bn' ? 'কালেকশন' : 'Collection'}
                    </label>
                    <select
                      id="preview-filter-collection"
                      value={shopCollection}
                      onChange={(e) => setShopCollection(e.target.value)}
                      className="mt-2 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
                    >
                      <option value="">{lang === 'bn' ? 'সব কালেকশন' : 'All collections'}</option>
                      {PREVIEW_COLLECTIONS.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {lang === 'bn' ? c.titleBn : c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="preview-filter-category" className="block text-xs font-semibold text-[var(--color-ink)]">
                      {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                    </label>
                    <select
                      id="preview-filter-category"
                      value={shopCategory}
                      onChange={(e) => setShopCategory(e.target.value)}
                      className="mt-2 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
                    >
                      <option value="">{lang === 'bn' ? 'সব ক্যাটাগরি' : 'All categories'}</option>
                      {previewCategories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-3 border-t border-[var(--color-border)] pt-5">
                    <p className="text-xs font-semibold text-[var(--color-ink)]">
                      {lang === 'bn' ? 'দামের সীমা (৳)' : 'Price range (BDT ৳)'}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        aria-label="Minimum price in BDT"
                        value={shopMinPrice}
                        onChange={(e) => setShopMinPrice(e.target.value)}
                        placeholder="Min"
                        className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm tabular-nums text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)]"
                      />
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        aria-label="Maximum price in BDT"
                        value={shopMaxPrice}
                        onChange={(e) => setShopMaxPrice(e.target.value)}
                        placeholder="Max"
                        className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm tabular-nums text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)]"
                      />
                    </div>
                    {shopPriceError && (
                      <p role="alert" className="text-xs text-[var(--color-error)]">
                        {shopPriceError}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[var(--color-border)] pt-5">
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--color-ink)]">
                      <input
                        type="checkbox"
                        checked={shopOnOffer}
                        onChange={(e) => setShopOnOffer(e.target.checked)}
                        className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-accent)]"
                      />
                      <span>{lang === 'bn' ? 'শুধু অফার/ছাড় দেখান' : 'Offers & discounts only'}</span>
                    </label>
                  </div>
                </div>
              </aside>

              <section aria-label="Filtered products" className="lg:col-span-9">
                {shopFilteredProducts.length === 0 ? (
                  <div className="mx-auto flex max-w-xl flex-col items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-6 py-12 text-center">
                    <Search className="h-6 w-6 text-[var(--color-ink-muted)]" aria-hidden="true" />
                    <h2 className="mt-4 font-display text-2xl font-semibold text-[var(--color-ink)]">
                      {lang === 'bn' ? 'কোনো পণ্য পাওয়া যায়নি' : 'No matching products found'}
                    </h2>
                    <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                      {shopPriceError || 'Try adjusting your search query, price range, or active filters.'}
                    </p>
                    <button
                      type="button"
                      onClick={clearShopFilters}
                      className="mt-6 min-h-[42px] rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
                    >
                      {lang === 'bn' ? 'সব ফিল্টার মুছুন' : 'Clear filters'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {shopFilteredProducts.map((product) => (
                      <PreviewProductCard
                        key={product.id}
                        product={product}
                        lang={lang}
                        onSelect={(s) => navigate(`/products/${s}`)}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        ) : activePath === '/products/new-arrivals' ? (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
              <button type="button" onClick={() => navigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">Home</button>
              <span className="mx-2">/</span>
              <button type="button" onClick={() => navigate('/products')} className="hover:text-[var(--color-ink)] cursor-pointer">Products</button>
              <span className="mx-2">/</span>
              <span aria-current="page" className="text-[var(--color-ink-secondary)]">New Arrivals</span>
            </nav>
            <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
              <div>
                <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                  {lang === 'bn' ? 'নতুন পণ্য' : 'New Arrivals'}
                </h1>
                <p className="mt-2 text-base text-[var(--color-ink-secondary)]">
                  Published products ordered strictly by publication date (newest first).
                </p>
              </div>
              <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                {newArrivalsProducts.length} sample items
              </p>
            </header>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {newArrivalsProducts.map((product) => (
                <PreviewProductCard key={product.id} product={product} lang={lang} onSelect={(s) => navigate(`/products/${s}`)} />
              ))}
            </div>
          </div>
        ) : activePath === '/products/best-sellers' ? (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
              <button type="button" onClick={() => navigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">Home</button>
              <span className="mx-2">/</span>
              <button type="button" onClick={() => navigate('/products')} className="hover:text-[var(--color-ink)] cursor-pointer">Products</button>
              <span className="mx-2">/</span>
              <span aria-current="page" className="text-[var(--color-ink-secondary)]">Best Sellers</span>
            </nav>
            <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
              <div>
                <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                  {lang === 'bn' ? 'সর্বাধিক বিক্রিত' : 'Best Sellers'}
                </h1>
                <p className="mt-2 text-base text-[var(--color-ink-secondary)]">
                  Sales-backed ranking appears only after qualifying non-demo Paid or Delivered orders exist.
                </p>
              </div>
              <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                {bestSellersProducts.length} curated items
              </p>
            </header>
            <div className="mt-6 rounded-lg border border-[#bdd3e2] bg-[#eef4f8] px-4 py-3 text-sm text-[var(--color-ink)]">
              <span className="font-semibold text-[#1e4d6b]">Curated Selection: </span>
              No qualifying non-demo Paid or Delivered sales exist yet. Showing curated picks with no sales-backed claim.
            </div>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {bestSellersProducts.map((product) => (
                <PreviewProductCard key={product.id} product={product} lang={lang} onSelect={(s) => navigate(`/products/${s}`)} />
              ))}
            </div>
          </div>
        ) : activeCollection ? (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
              <button type="button" onClick={() => navigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">Home</button>
              {activeCollection.group === 'products' && (
                <>
                  <span className="mx-2">/</span>
                  <button type="button" onClick={() => navigate('/products')} className="hover:text-[var(--color-ink)] cursor-pointer">Products</button>
                </>
              )}
              <span className="mx-2">/</span>
              <span aria-current="page" className="text-[var(--color-ink-secondary)]">{activeCollection.title}</span>
            </nav>

            <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                  {lang === 'bn' ? activeCollection.titleBn : activeCollection.title}
                </h1>
                <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
                  {activeCollection.description}
                </p>
              </div>
              <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums shrink-0">
                {collectionProducts.length} sample {collectionProducts.length === 1 ? 'item' : 'items'}
              </p>
            </header>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {collectionProducts.map((product) => (
                <PreviewProductCard key={product.id} product={product} lang={lang} onSelect={(s) => navigate(`/products/${s}`)} />
              ))}
            </div>
          </div>
        ) : activePath === '/cart' ? (
          <PreviewCartView
            items={cartItems}
            lang={lang}
            onNavigate={navigate}
            onUpdateQty={updateCartQty}
            onRemove={removeFromCart}
            onClear={clearCart}
          />
        ) : activePath === '/checkout' ? (
          <PreviewCheckoutView
            items={cartItems}
            lang={lang}
            onNavigate={navigate}
            onClearCart={clearCart}
          />
        ) : detailProduct ? (
          <PreviewProductDetailView
            product={detailProduct}
            related={PREVIEW_PRODUCTS.filter((p) => p.slug !== detailProduct.slug).slice(0, 3)}
            lang={lang}
            onNavigate={navigate}
            onAddToBag={addToBag}
          />
        ) : activePath === '/parents' ? (
          <PreviewParentsHubView lang={lang} onNavigate={navigate} />
        ) : detailArticle ? (
          <PreviewArticleDetailView article={detailArticle} lang={lang} onNavigate={navigate} />
        ) : activePath === '/videos' ? (
          <PreviewVideoGalleryView lang={lang} onNavigate={navigate} />
        ) : detailVideo ? (
          <PreviewVideoDetailView video={detailVideo} lang={lang} onNavigate={navigate} />
        ) : activePath === '/reviews' ? (
          <PreviewReviewsView lang={lang} onNavigate={navigate} />
        ) : activePath === '/contact' ? (
          <PreviewContactView lang={lang} onNavigate={navigate} />
        ) : activePath === '/complaints' ? (
          <PreviewComplaintsView lang={lang} onNavigate={navigate} />
        ) : activePath === '/returns' ? (
          <PreviewReturnsView lang={lang} onNavigate={navigate} />
        ) : activePath === '/admin' ? (
          <PreviewAdminView onNavigate={navigate} />
        ) : activePath === '/about' ? (
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">Brand</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
              About Us.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
              Enso Curates is a responsive e-commerce and family-content platform for discovering
              infant, baby, and children’s products. It combines product shopping with parenting
              resources, product videos, genuine customer reviews, and support workflows for
              complaints and returns/refunds.
            </p>
            <ul className="mt-8 space-y-2.5 border-t border-[var(--color-border)] pt-6 text-sm text-[var(--color-ink-secondary)]">
              <li>· Initial launch market: Bangladesh only, in English and বাংলা, priced in BDT (৳).</li>
              <li>· Expert-reviewed labels appear only with verified reviewer credentials and records.</li>
              <li>· Best Sellers uses qualifying non-demo orders or is presented as curated.</li>
              <li>· Complaints and return requests stay private behind session or email OTP checks.</li>
              <li>· Cash on Delivery (COD) is available at zero COD cost, with 7-day return review policy.</li>
            </ul>
            <div className="mt-10 border-t border-[var(--color-border)] pt-8">
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                Explore Enso Curates
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { href: '/products', label: 'Products', desc: 'Collections and Shop All' },
                  { href: '/parents', label: 'Parents', desc: 'Family guides and articles' },
                  { href: '/videos', label: 'Videos', desc: 'Product demonstrations' },
                  { href: '/reviews', label: 'Reviews', desc: 'Moderated customer feedback' },
                  { href: '/returns', label: 'Returns & Refunds', desc: '7-day review policy' },
                  { href: '/contact', label: 'Contact', desc: 'Send our team a message' },
                ].map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => navigate(item.href)}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 text-left transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-canvas)] cursor-pointer"
                  >
                    <p className="text-sm font-semibold text-[var(--color-ink)]">{item.label}</p>
                    <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] cursor-pointer"
              >
                Contact us
              </button>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
              <button type="button" onClick={() => navigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">
                Home
              </button>
              <span className="mx-2">/</span>
              <span aria-current="page" className="text-[var(--color-ink-secondary)]">
                {placeholderInfo?.title || activePath}
              </span>
            </nav>

            <header className="mt-6 max-w-2xl">
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                {placeholderInfo?.section || 'Page'}
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
                {placeholderInfo?.title || 'Destination'}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[var(--color-ink-secondary)]">
                {placeholderInfo?.description}
              </p>
            </header>

            <div className="mt-10 max-w-2xl rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6 sm:p-8">
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                Scheduled for {placeholderInfo?.slice || 'upcoming slice'}
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-[var(--color-ink)]">
                {placeholderInfo?.title || 'Page'} is queued for implementation
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                The route and navigation shell are active. Live backend data and interactive workflows
                will connect in its scheduled slice.
              </p>
              <button
                type="button"
                onClick={() => navigate('/products')}
                className="mt-6 min-h-[42px] rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
              >
                Explore Products
              </button>
            </div>
          </div>
        )}

        {/* Quiet state preview bar */}
        <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-ink-muted)]">
            <span className="mr-1">Preview states:</span>
            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[var(--color-surface-muted)] p-1">
              {(['default', 'loading', 'empty', 'error', 'not-found'] as PreviewState[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPreviewState(s)}
                  className={`rounded-md px-2.5 py-1 font-medium capitalize transition-colors cursor-pointer ${
                    previewState === s
                      ? 'bg-[var(--color-canvas)] text-[var(--color-ink)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {s === 'not-found' ? '404' : s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="font-display text-xl font-semibold tracking-tight text-[var(--color-ink)] cursor-pointer"
              >
                Enso Curates
              </button>
              <p className="max-w-xs text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                A calm e-commerce and family-content platform for discovering infant, baby, and
                children’s products in Bangladesh.
              </p>
              <p className="text-xs text-[var(--color-ink-muted)]">
                English &amp; বাংলা · BDT (৳) · Cash on Delivery
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">Shop</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[var(--color-ink-secondary)]">
                {PRODUCTS_DROPDOWN.map((item) => (
                  <li key={item.href}>
                    <button type="button" onClick={() => navigate(item.href)} className="hover:text-[var(--color-ink)] cursor-pointer">
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">Resources</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[var(--color-ink-secondary)]">
                <li><button type="button" onClick={() => navigate('/parents')} className="hover:text-[var(--color-ink)] cursor-pointer">Parents</button></li>
                <li><button type="button" onClick={() => navigate('/videos')} className="hover:text-[var(--color-ink)] cursor-pointer">Videos</button></li>
                <li><button type="button" onClick={() => navigate('/reviews')} className="hover:text-[var(--color-ink)] cursor-pointer">Reviews</button></li>
                <li><button type="button" onClick={() => navigate('/about')} className="hover:text-[var(--color-ink)] cursor-pointer">About Us.</button></li>
                <li><button type="button" onClick={() => navigate('/contact')} className="hover:text-[var(--color-ink)] cursor-pointer">Contact</button></li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">Support</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-[var(--color-ink-secondary)]">
                <li><button type="button" onClick={() => navigate('/complaints')} className="hover:text-[var(--color-ink)] cursor-pointer">Complaints</button></li>
                <li><button type="button" onClick={() => navigate('/returns')} className="hover:text-[var(--color-ink)] cursor-pointer">Returns &amp; Refunds</button></li>
                <li><button type="button" onClick={() => navigate('/admin')} className="hover:text-[var(--color-ink)] cursor-pointer">Staff Admin</button></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-ink-muted)] sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Enso Curates. All rights reserved.</p>
            <p>7-day return window from delivery · Subject to staff review</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
