import Link from "next/link";
import { PUBLIC_CONTACT_LINKS } from "@/lib/navigation";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="font-display text-xl font-semibold tracking-tight text-[var(--color-ink)]"
            >
              Enso Curates
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              A calm e-commerce and family-content platform for discovering infant, baby,
              and children&apos;s products in Bangladesh.
            </p>
            <p className="text-xs text-[var(--color-ink-muted)]">
              English &amp; বাংলা · BDT (৳) · Cash on Delivery
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">Shop</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--color-ink-secondary)]">
              <li><Link href="/products/shop-all" className="hover:text-[var(--color-ink)]">Shop All</Link></li>
              <li><Link href="/products/new-arrivals" className="hover:text-[var(--color-ink)]">New Arrivals</Link></li>
              <li><Link href="/products/best-sellers" className="hover:text-[var(--color-ink)]">Best Sellers</Link></li>
              <li><Link href="/offers" className="hover:text-[var(--color-ink)]">Offers/Discount</Link></li>
              <li><Link href="/products/bags-and-accessories" className="hover:text-[var(--color-ink)]">Bags &amp; Accessories</Link></li>
              <li><Link href="/products/lifestyle" className="hover:text-[var(--color-ink)]">Lifestyle</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">Resources</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--color-ink-secondary)]">
              <li><Link href="/parents" className="hover:text-[var(--color-ink)]">Parents</Link></li>
              <li><Link href="/videos" className="hover:text-[var(--color-ink)]">Videos</Link></li>
              <li><Link href="/reviews" className="hover:text-[var(--color-ink)]">Reviews</Link></li>
              <li><Link href="/about" className="hover:text-[var(--color-ink)]">About Us.</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--color-ink)]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">Support</h2>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--color-ink-secondary)]">
              <li><Link href="/complaints" className="hover:text-[var(--color-ink)]">Complaints</Link></li>
              <li><Link href="/returns" className="hover:text-[var(--color-ink)]">Returns &amp; Refunds</Link></li>
              {PUBLIC_CONTACT_LINKS.whatsappUrl && (
                <li>
                  <a
                    href={PUBLIC_CONTACT_LINKS.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--color-ink)]"
                  >
                    WhatsApp Order Confirmation
                  </a>
                </li>
              )}
              {PUBLIC_CONTACT_LINKS.messengerUrl && (
                <li>
                  <a
                    href={PUBLIC_CONTACT_LINKS.messengerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--color-ink)]"
                  >
                    Messenger Order Confirmation
                  </a>
                </li>
              )}
              <li><Link href="/admin" className="hover:text-[var(--color-ink)]">Staff Admin</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-ink-muted)] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Enso Curates. All rights reserved.</p>
          <p>7-day return window from delivery · Subject to staff review</p>
        </div>
      </div>
    </footer>
  );
}
