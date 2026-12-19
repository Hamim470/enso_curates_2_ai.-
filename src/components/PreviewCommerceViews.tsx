import { useState, type FormEvent } from 'react';
import { ShoppingBag } from 'lucide-react';
import { formatBdt, type PreviewProduct } from '../data/previewCatalog';

export type PreviewLang = 'en' | 'bn';

export interface PreviewCartItem {
  slug: string;
  name: string;
  nameBn: string;
  priceBdt: number;
  image: string;
  alt: string;
  quantity: number;
}

const BD_PHONE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;
const DELIVERY_FEES: Record<'inside_dhaka' | 'outside_dhaka', number> = {
  inside_dhaka: 70,
  outside_dhaka: 130,
};

export function PreviewProductDetailView({
  product,
  related,
  lang,
  onNavigate,
  onAddToBag,
}: {
  product: PreviewProduct;
  related: PreviewProduct[];
  lang: PreviewLang;
  onNavigate: (href: string) => void;
  onAddToBag: (product: PreviewProduct, qty: number) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const title = lang === 'bn' ? product.nameBn : product.name;
  const hasCompareAt =
    typeof product.compareAtPriceBdt === 'number' &&
    product.compareAtPriceBdt > product.priceBdt;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">
          {lang === 'bn' ? 'হোম' : 'Home'}
        </button>
        <span className="mx-2">/</span>
        <button type="button" onClick={() => onNavigate('/products/shop-all')} className="hover:text-[var(--color-ink)] cursor-pointer">
          {lang === 'bn' ? 'সব পণ্য' : 'Shop All'}
        </button>
        <span className="mx-2">/</span>
        <span aria-current="page" className="text-[var(--color-ink-secondary)]">{title}</span>
      </nav>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
            <img
              src={product.image}
              alt={product.alt}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col lg:col-span-6">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            {product.categoryName} · Sample fixture
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {title}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
              {formatBdt(product.priceBdt)}
            </span>
            {hasCompareAt && (
              <span className="text-base text-[var(--color-ink-muted)] line-through tabular-nums">
                {formatBdt(product.compareAtPriceBdt!)}
              </span>
            )}
            {product.offerLabel && (
              <span className="text-xs font-medium text-[var(--color-accent)]">
                {product.offerLabel}
              </span>
            )}
          </div>

          <p className={`mt-3 text-sm font-medium ${product.isAvailable ? 'text-[#1b5e42]' : 'text-[#a12626]'}`}>
            {product.isAvailable ? 'In stock' : 'Out of stock'}
          </p>

          <p className="mt-5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            {product.shortDescription}
          </p>

          <div className="mt-8 space-y-4 border-t border-[var(--color-border)] pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)]">
                <button
                  type="button"
                  disabled={!product.isAvailable || quantity <= 1}
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="inline-flex h-full w-10 items-center justify-center text-base hover:bg-[var(--color-surface-subtle)] disabled:opacity-40 cursor-pointer"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  disabled={!product.isAvailable || quantity >= 20}
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="inline-flex h-full w-10 items-center justify-center text-base hover:bg-[var(--color-surface-subtle)] disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!product.isAvailable}
                onClick={() => {
                  onAddToBag(product, quantity);
                  setAdded(true);
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:opacity-50 cursor-pointer"
              >
                {lang === 'bn' ? 'ব্যাগে যোগ করুন' : 'Add to bag'}
              </button>
            </div>

            {added && (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#b8dbc9] bg-[#edf6f2] px-4 py-3 text-sm"
              >
                <span className="font-medium text-[#1b5e42]">
                  Added {quantity} to your bag.
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('/cart')}
                  className="font-medium text-[var(--color-accent)] underline underline-offset-4 cursor-pointer"
                >
                  View bag &amp; checkout
                </button>
              </div>
            )}
          </div>

          <dl className="mt-8 space-y-2.5 border-t border-[var(--color-border)] pt-6 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-ink-muted)]">Payment</dt>
              <dd className="font-medium text-[var(--color-ink)]">Cash on Delivery or Contact to Order</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-ink-muted)]">Returns</dt>
              <dd className="text-[var(--color-ink-secondary)]">7-day return window from delivery</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="mt-14 grid grid-cols-1 gap-6 border-t border-[var(--color-border)] pt-10 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">Customer Reviews</h2>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            Approved customer reviews with verified-purchase badges connect in Slice 8.
          </p>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">Product Videos</h2>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            Product demonstrations and tutorials from the video gallery connect in Slice 7.
          </p>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-14 border-t border-[var(--color-border)] pt-12">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
            {lang === 'bn' ? 'সম্পর্কিত পণ্য' : 'Related essentials'}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(`/products/${item.slug}`)}
                className="group flex flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] text-left transition-colors hover:border-[var(--color-border-strong)] cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-subtle)]">
                  <img
                    src={item.image}
                    alt={item.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-[var(--color-ink-muted)]">{item.categoryName} · Sample fixture</p>
                  <h3 className="mt-1 text-[15px] font-semibold text-[var(--color-ink)]">
                    {lang === 'bn' ? item.nameBn : item.name}
                  </h3>
                  <p className="mt-2 text-sm font-semibold tabular-nums">{formatBdt(item.priceBdt)}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function PreviewCartView({
  items,
  lang,
  onNavigate,
  onUpdateQty,
  onRemove,
  onClear,
}: {
  items: PreviewCartItem[];
  lang: PreviewLang;
  onNavigate: (href: string) => void;
  onUpdateQty: (slug: string, qty: number) => void;
  onRemove: (slug: string) => void;
  onClear: () => void;
}) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.priceBdt * item.quantity, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">Interactive preview · Sample fixtures</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {lang === 'bn' ? 'আপনার ব্যাগ' : 'Your Bag'}
          </h1>
        </div>
        <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </p>
      </header>

      {items.length === 0 ? (
        <div className="mx-auto mt-10 flex max-w-xl flex-col items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-6 py-12 text-center">
          <ShoppingBag className="h-7 w-7 text-[var(--color-ink-muted)]" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-[var(--color-ink)]">
            {lang === 'bn' ? 'আপনার ব্যাগ খালি' : 'Your bag is empty'}
          </h2>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            Select any sample product to add it to your bag and test checkout.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/products/shop-all')}
            className="mt-6 min-h-[42px] rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
          >
            {lang === 'bn' ? 'সব পণ্য দেখুন' : 'Browse Shop All'}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section className="space-y-4 lg:col-span-8">
            {items.map((item) => {
              const title = lang === 'bn' ? item.nameBn : item.name;
              return (
                <article
                  key={item.slug}
                  className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4 sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(`/products/${item.slug}`)}
                    className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-[var(--color-surface-subtle)] sm:w-28 cursor-pointer"
                  >
                    <img src={item.image} alt={item.alt} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  </button>
                  <div className="flex flex-1 flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/products/${item.slug}`)}
                      className="text-left text-base font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)] cursor-pointer"
                    >
                      {title}
                    </button>
                    <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">{formatBdt(item.priceBdt)} each</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex h-10 items-center rounded-md border border-[var(--color-border-strong)]">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        onClick={() => onUpdateQty(item.slug, item.quantity - 1)}
                        className="inline-flex h-full w-9 items-center justify-center hover:bg-[var(--color-surface-subtle)] disabled:opacity-40 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        disabled={item.quantity >= 20}
                        onClick={() => onUpdateQty(item.slug, item.quantity + 1)}
                        className="inline-flex h-full w-9 items-center justify-center hover:bg-[var(--color-surface-subtle)] disabled:opacity-40 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <p className="min-w-[80px] text-right text-sm font-semibold tabular-nums">
                      {formatBdt(item.priceBdt * item.quantity)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onRemove(item.slug)}
                      className="text-xs text-[var(--color-ink-muted)] hover:text-[#a12626] hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              );
            })}
            <div className="flex justify-end">
              <button type="button" onClick={onClear} className="text-xs text-[var(--color-ink-muted)] hover:underline cursor-pointer">
                Clear bag
              </button>
            </div>
          </section>

          <aside className="lg:col-span-4">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">Order Summary</h2>
              <dl className="mt-5 space-y-3 border-b border-[var(--color-border)] pb-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--color-ink-secondary)]">Subtotal</dt>
                  <dd className="font-semibold tabular-nums">{formatBdt(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--color-ink-secondary)]">Delivery fee</dt>
                  <dd className="text-[var(--color-ink-muted)]">Calculated at checkout</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => onNavigate('/checkout')}
                className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
              >
                {lang === 'bn' ? 'চেকআউটে যান' : 'Proceed to checkout'}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export function PreviewCheckoutView({
  items,
  lang,
  onNavigate,
  onClearCart,
}: {
  items: PreviewCartItem[];
  lang: PreviewLang;
  onNavigate: (href: string) => void;
  onClearCart: () => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [zone, setZone] = useState<'inside_dhaka' | 'outside_dhaka'>('inside_dhaka');
  const [method, setMethod] = useState<'COD' | 'CONTACT_ORDER'>('COD');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    orderNumber: string;
    totalBdt: number;
    method: 'COD' | 'CONTACT_ORDER';
    deliveryFee: number;
  } | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.priceBdt * item.quantity, 0);
  const deliveryFee = DELIVERY_FEES[zone];
  const total = subtotal + deliveryFee;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[\s-]/g, '');
    if (name.trim().length < 2) {
      setError('Enter your full name.');
      return;
    }
    if (!BD_PHONE_PATTERN.test(cleanedPhone)) {
      setError('Enter a valid Bangladesh mobile number (e.g., 017XXXXXXXX).');
      return;
    }
    if (city.trim().length < 2 || address.trim().length < 8) {
      setError('Enter your district/city and a complete delivery address.');
      return;
    }
    setError('');
    const randomCode = Math.floor(100000 + Math.random() * 899999);
    setConfirmation({
      orderNumber: `EC-PREVIEW-${randomCode}`,
      totalBdt: total,
      method,
      deliveryFee,
    });
    onClearCart();
  }

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:py-16">
        <div role="status" className="rounded-xl border border-[#b8dbc9] bg-[#edf6f2] p-6 sm:p-8">
          <p className="text-xs font-semibold text-[#1b5e42]">
            {confirmation.method === 'COD' ? 'Pending COD (Preview)' : 'Contact Pending (Preview)'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--color-ink)]">
            Order request previewed
          </h1>
          <p className="mt-2 font-mono-code text-sm tabular-nums text-[var(--color-ink)]">
            Reference: {confirmation.orderNumber}
          </p>
          <p className="mt-3 text-sm text-[var(--color-ink-secondary)]">
            In production, the Express API recalculates all prices and stock from MongoDB before saving your order.
          </p>
          <p className="mt-4 text-base font-semibold tabular-nums text-[var(--color-ink)]">
            Total: {formatBdt(confirmation.totalBdt)} (includes {formatBdt(confirmation.deliveryFee)} delivery)
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/products/shop-all')}
            className="mt-6 min-h-[42px] rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
          >
            Continue shopping
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[var(--color-ink)]">Your bag is empty</h1>
        <button
          type="button"
          onClick={() => onNavigate('/products/shop-all')}
          className="mt-6 min-h-[42px] rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white cursor-pointer"
        >
          Browse Shop All
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="max-w-2xl border-b border-[var(--color-border)] pb-8">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">Interactive preview · COD &amp; Contact-to-Order only</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === 'bn' ? 'চেকআউট' : 'Checkout'}
        </h1>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
          {error && (
            <p role="alert" className="rounded-lg border border-[#e8b8b8] bg-[#fceeee] px-4 py-3 text-sm text-[#a12626]">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prev-name" className="block text-xs font-semibold">Full name *</label>
              <input id="prev-name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="prev-phone" className="block text-xs font-semibold">Bangladesh mobile *</label>
              <input id="prev-phone" placeholder="017XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] px-3 text-sm tabular-nums" />
            </div>
          </div>
          <div>
            <label htmlFor="prev-city" className="block text-xs font-semibold">District / City *</label>
            <input id="prev-city" value={city} onChange={(e) => setCity(e.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="prev-address" className="block text-xs font-semibold">Full delivery address *</label>
            <textarea id="prev-address" rows={3} value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] px-3 py-2 text-sm" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {([
              { value: 'inside_dhaka', label: 'Inside Dhaka', fee: 70 },
              { value: 'outside_dhaka', label: 'Outside Dhaka', fee: 130 },
            ] as const).map((z) => (
              <label
                key={z.value}
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 text-sm ${
                  zone === z.value ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]' : 'border-[var(--color-border)]'
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  <input type="radio" checked={zone === z.value} onChange={() => setZone(z.value)} className="accent-[var(--color-accent)]" />
                  {z.label}
                </span>
                <span className="font-semibold tabular-nums">{formatBdt(z.fee)}</span>
              </label>
            ))}
          </div>

          <div className="space-y-3">
            {([
              { value: 'COD', title: 'Cash on Delivery (COD)', desc: 'Pay in cash after confirmation call.' },
              { value: 'CONTACT_ORDER', title: 'Contact to Order (WhatsApp / Messenger)', desc: 'Save order reference and finalize via message.' },
            ] as const).map((m) => (
              <label
                key={m.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                  method === m.value ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]' : 'border-[var(--color-border)]'
                }`}
              >
                <input type="radio" checked={method === m.value} onChange={() => setMethod(m.value)} className="mt-1 accent-[var(--color-accent)]" />
                <span>
                  <span className="block text-sm font-semibold">{m.title}</span>
                  <span className="text-xs text-[var(--color-ink-secondary)]">{m.desc}</span>
                </span>
              </label>
            ))}
            <p className="text-xs text-[var(--color-ink-muted)]">
              Online card/MFS checkout is excluded in the free build.
            </p>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[46px] items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-3 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
          >
            {method === 'COD' ? `Place COD order · ${formatBdt(total)}` : `Save order reference · ${formatBdt(total)}`}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
            <h2 className="font-display text-xl font-semibold">Order Summary</h2>
            <ul className="mt-4 space-y-2.5 border-b border-[var(--color-border)] pb-4 text-sm">
              {items.map((item) => (
                <li key={item.slug} className="flex justify-between gap-4">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="tabular-nums">{formatBdt(item.priceBdt * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--color-ink-secondary)]">Subtotal</dt>
                <dd className="tabular-nums">{formatBdt(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--color-ink-secondary)]">Estimated delivery</dt>
                <dd className="tabular-nums">{formatBdt(deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-semibold">
                <dt>Total (BDT)</dt>
                <dd className="tabular-nums">{formatBdt(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
