import { useMemo, useState, type FormEvent } from 'react';
import { formatBdt } from '../data/previewCatalog';
import {
  PREVIEW_ARTICLES,
  PREVIEW_ARTICLE_CATEGORIES,
  PREVIEW_VIDEOS,
  PREVIEW_VIDEO_CATEGORIES,
} from './PreviewContentViews';

const ORDER_STATUSES = [
  'Pending COD',
  'Contact Pending',
  'Confirmed',
  'Paid',
  'Delivered',
  'Cancelled',
] as const;

const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const;
const COMPLAINT_STATUSES = [
  'submitted',
  'under_review',
  'awaiting_customer',
  'resolved',
  'closed',
] as const;
const RETURN_STATUSES = [
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'completed',
] as const;
const CONTACT_STATUSES = ['new', 'in_progress', 'resolved'] as const;

type ContentStatus = 'draft' | 'published' | 'archived';

interface PreviewOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerCity: string;
  totalBdt: number;
  status: (typeof ORDER_STATUSES)[number];
  deliveryVerified: boolean;
}

interface PreviewAdminArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  expertReviewed: boolean;
  reviewerName: string;
  status: ContentStatus;
}

interface PreviewAdminVideo {
  id: string;
  slug: string;
  title: string;
  category: string;
  format: 'landscape' | 'short';
  youtubeId: string;
  status: ContentStatus;
}

interface PreviewModerationReview {
  id: string;
  productSlug: string;
  reviewerName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  status: (typeof REVIEW_STATUSES)[number];
}

interface PreviewModerationComplaint {
  id: string;
  referenceCode: string;
  subject: string;
  status: (typeof COMPLAINT_STATUSES)[number];
  customerMessage: string;
  internalNotes: string;
}

interface PreviewModerationReturn {
  id: string;
  referenceCode: string;
  orderNumber: string;
  itemDetails: string;
  status: (typeof RETURN_STATUSES)[number];
  approvedRefundBdt: number | null;
  customerMessage: string;
  internalNotes: string;
}

interface PreviewModerationContact {
  id: string;
  referenceCode: string;
  name: string;
  subject: string;
  message: string;
  status: (typeof CONTACT_STATUSES)[number];
}

function extractPreviewYouTubeId(input: string): string | null {
  const value = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.replace(/^\/+/, '').split('/')[0];
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
      const m = url.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})(?:\/|$)/);
      if (m) return m[1];
    }
    return null;
  } catch {
    return null;
  }
}

export function PreviewAdminOrdersPanel({
  canWrite,
  onNotice,
}: {
  canWrite: boolean;
  onNotice: (msg: string) => void;
}) {
  const [orders, setOrders] = useState<PreviewOrder[]>([
    {
      id: 'ord_pv_1',
      orderNumber: 'ENSO-PV-1001',
      customerName: 'Sample Buyer (Dhaka)',
      customerCity: 'Dhaka',
      totalBdt: 1520,
      status: 'Pending COD',
      deliveryVerified: false,
    },
    {
      id: 'ord_pv_2',
      orderNumber: 'ENSO-PV-1002',
      customerName: 'Sample Buyer (Chattogram)',
      customerCity: 'Chattogram',
      totalBdt: 2420,
      status: 'Confirmed',
      deliveryVerified: false,
    },
  ]);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) =>
      `${o.orderNumber} ${o.customerName} ${o.customerCity}`.toLowerCase().includes(q),
    );
  }, [orders, query]);

  function updateStatus(id: string, status: (typeof ORDER_STATUSES)[number]) {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status, deliveryVerified: status === 'Delivered' ? true : o.deliveryVerified }
          : o,
      ),
    );
    onNotice(`Preview order updated to ${status}.`);
  }

  return (
    <div className="mt-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          placeholder="Search preview orders..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-10 w-64 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
        />
        <p className="text-xs text-[var(--color-ink-muted)]">In-memory preview records only</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
        <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
          <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Delivery</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
            {filtered.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-mono-code text-xs font-medium">{o.orderNumber}</td>
                <td className="px-4 py-3">{o.customerName}</td>
                <td className="px-4 py-3 tabular-nums">{formatBdt(o.totalBdt)}</td>
                <td className="px-4 py-3 text-xs text-[var(--color-ink-secondary)]">
                  {o.deliveryVerified ? 'Verified delivered' : o.customerCity}
                </td>
                <td className="px-4 py-3">
                  {canWrite ? (
                    <select
                      aria-label={`Status for ${o.orderNumber}`}
                      value={o.status}
                      onChange={(e) =>
                        updateStatus(o.id, e.target.value as (typeof ORDER_STATUSES)[number])
                      }
                      className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 text-xs"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  ) : (
                    <span>{o.status}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PreviewAdminContentPanel({
  canWrite,
  canPublish,
  onNotice,
}: {
  canWrite: boolean;
  canPublish: boolean;
  onNotice: (msg: string) => void;
}) {
  const [subTab, setSubTab] = useState<'articles' | 'videos'>('articles');
  const [articles, setArticles] = useState<PreviewAdminArticle[]>(() =>
    PREVIEW_ARTICLES.map((a, idx) => ({
      id: `art_pv_${idx + 1}`,
      slug: a.slug,
      title: a.title,
      category: a.category,
      expertReviewed: false,
      reviewerName: '',
      status: 'published',
    })),
  );
  const [videos, setVideos] = useState<PreviewAdminVideo[]>(() =>
    PREVIEW_VIDEOS.map((v, idx) => ({
      id: `vid_pv_${idx + 1}`,
      slug: v.slug,
      title: v.title,
      category: v.category,
      format: v.format,
      youtubeId: idx === 0 ? 'dQw4w9WgXcQ' : idx === 1 ? 'aqz-KE-bpKQ' : 'ysz5S6PUM-U',
      status: 'published',
    })),
  );

  const [formError, setFormError] = useState('');
  const [artTitle, setArtTitle] = useState('');
  const [artSlug, setArtSlug] = useState('');
  const [artCategory, setArtCategory] = useState('newborn-care');
  const [artExpert, setArtExpert] = useState(false);
  const [artReviewer, setArtReviewer] = useState('');
  const [artStatus, setArtStatus] = useState<ContentStatus>('draft');

  const [vidTitle, setVidTitle] = useState('');
  const [vidSlug, setVidSlug] = useState('');
  const [vidCategory, setVidCategory] = useState('demonstrations');
  const [vidFormat, setVidFormat] = useState<'landscape' | 'short'>('landscape');
  const [vidUrl, setVidUrl] = useState('');
  const [vidStatus, setVidStatus] = useState<ContentStatus>('draft');

  function handleAddArticle(e: FormEvent) {
    e.preventDefault();
    if (artTitle.trim().length < 4 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(artSlug.trim().toLowerCase())) {
      setFormError('Enter an article title and lowercase hyphenated slug.');
      return;
    }
    if (artExpert && !artReviewer.trim()) {
      setFormError('Expert-reviewed articles require verified reviewer details.');
      return;
    }
    const nextStatus: ContentStatus = canPublish ? artStatus : 'draft';
    setArticles((prev) => [
      {
        id: `art_pv_${Date.now()}`,
        slug: artSlug.trim().toLowerCase(),
        title: artTitle.trim(),
        category: artCategory,
        expertReviewed: artExpert,
        reviewerName: artReviewer.trim(),
        status: nextStatus,
      },
      ...prev,
    ]);
    setArtTitle('');
    setArtSlug('');
    setArtExpert(false);
    setArtReviewer('');
    setArtStatus('draft');
    setFormError('');
    onNotice(`Preview article saved as ${nextStatus}.`);
  }

  function handleAddVideo(e: FormEvent) {
    e.preventDefault();
    const ytId = extractPreviewYouTubeId(vidUrl);
    if (vidTitle.trim().length < 3 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(vidSlug.trim().toLowerCase())) {
      setFormError('Enter a video title and lowercase hyphenated slug.');
      return;
    }
    if (!ytId) {
      setFormError('Enter a valid YouTube URL or 11-character video ID.');
      return;
    }
    const nextStatus: ContentStatus = canPublish ? vidStatus : 'draft';
    setVideos((prev) => [
      {
        id: `vid_pv_${Date.now()}`,
        slug: vidSlug.trim().toLowerCase(),
        title: vidTitle.trim(),
        category: vidCategory,
        format: vidFormat,
        youtubeId: ytId,
        status: nextStatus,
      },
      ...prev,
    ]);
    setVidTitle('');
    setVidSlug('');
    setVidUrl('');
    setVidStatus('draft');
    setFormError('');
    onNotice(`Preview video saved as ${nextStatus} (YouTube ID ${ytId}).`);
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['articles', 'videos'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setSubTab(tab);
                setFormError('');
              }}
              className={`min-h-[36px] rounded-md border px-3.5 text-xs font-medium capitalize cursor-pointer ${
                subTab === tab
                  ? 'border-[var(--color-accent)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] text-[var(--color-ink-secondary)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--color-ink-muted)]">In-memory preview CMS</p>
      </div>

      {formError && <p role="alert" className="text-xs text-[var(--color-error)]">{formError}</p>}

      {subTab === 'articles' && (
        <div className="space-y-6">
          {canWrite && (
            <form onSubmit={handleAddArticle} className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <input type="text" placeholder="Article title *" value={artTitle} onChange={(e) => setArtTitle(e.target.value)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                <input type="text" placeholder="article-slug *" value={artSlug} onChange={(e) => setArtSlug(e.target.value)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono-code text-xs" />
                <select value={artCategory} onChange={(e) => setArtCategory(e.target.value)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                  {PREVIEW_ARTICLE_CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                </select>
                <select value={canPublish ? artStatus : 'draft'} disabled={!canPublish} onChange={(e) => setArtStatus(e.target.value as ContentStatus)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm disabled:opacity-60">
                  <option value="draft">Draft</option>
                  {canPublish && <option value="published">Published</option>}
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={artExpert} onChange={(e) => setArtExpert(e.target.checked)} className="accent-[var(--color-accent)]" />
                  <span>Expert-reviewed</span>
                </label>
                {artExpert && (
                  <input type="text" placeholder="Verified reviewer name *" value={artReviewer} onChange={(e) => setArtReviewer(e.target.value)} className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-xs" />
                )}
                <button type="submit" className="ml-auto inline-flex min-h-[38px] items-center rounded-md bg-[var(--color-accent)] px-4 text-xs font-medium text-white cursor-pointer">
                  Add article
                </button>
              </div>
            </form>
          )}
          <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
              <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Review</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
                {articles.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{a.title}</p>
                      <p className="font-mono-code text-xs text-[var(--color-ink-muted)]">{a.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{a.category}</td>
                    <td className="px-4 py-3 text-xs">{a.expertReviewed ? `Verified: ${a.reviewerName}` : 'Standard'}</td>
                    <td className="px-4 py-3 capitalize">{a.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'videos' && (
        <div className="space-y-6">
          {canWrite && (
            <form onSubmit={handleAddVideo} className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input type="text" placeholder="Video title *" value={vidTitle} onChange={(e) => setVidTitle(e.target.value)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                <input type="text" placeholder="video-slug *" value={vidSlug} onChange={(e) => setVidSlug(e.target.value)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono-code text-xs" />
                <input type="text" placeholder="YouTube URL or 11-char ID *" value={vidUrl} onChange={(e) => setVidUrl(e.target.value)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                <select value={vidCategory} onChange={(e) => setVidCategory(e.target.value)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                  {PREVIEW_VIDEO_CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                </select>
                <select value={vidFormat} onChange={(e) => setVidFormat(e.target.value as 'landscape' | 'short')} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                  <option value="landscape">Landscape (16:9)</option>
                  <option value="short">Short (9:16)</option>
                </select>
                <select value={canPublish ? vidStatus : 'draft'} disabled={!canPublish} onChange={(e) => setVidStatus(e.target.value as ContentStatus)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm disabled:opacity-60">
                  <option value="draft">Draft</option>
                  {canPublish && <option value="published">Published</option>}
                </select>
              </div>
              <button type="submit" className="inline-flex min-h-[38px] items-center rounded-md bg-[var(--color-accent)] px-4 text-xs font-medium text-white cursor-pointer">
                Add video
              </button>
            </form>
          )}
          <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
              <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Format</th>
                  <th className="px-4 py-3">YouTube ID</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
                {videos.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{v.title}</p>
                      <p className="font-mono-code text-xs text-[var(--color-ink-muted)]">{v.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-xs capitalize">{v.format}</td>
                    <td className="px-4 py-3 font-mono-code text-xs">{v.youtubeId}</td>
                    <td className="px-4 py-3 capitalize">{v.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function PreviewAdminModerationPanel({
  canWrite,
  onNotice,
}: {
  canWrite: boolean;
  onNotice: (msg: string) => void;
}) {
  const [subTab, setSubTab] = useState<'reviews' | 'complaints' | 'returns' | 'inbox'>('reviews');
  const [reviews, setReviews] = useState<PreviewModerationReview[]>([
    {
      id: 'rev_pv_1',
      productSlug: 'organic-muslin-swaddle-set',
      reviewerName: 'Sample Parent',
      rating: 5,
      comment: 'Soft weave and quick wash drying in warm weather.',
      verifiedPurchase: false,
      status: 'pending',
    },
  ]);
  const [complaints, setComplaints] = useState<PreviewModerationComplaint[]>([
    {
      id: 'cmp_pv_1',
      referenceCode: 'CMP-PV-1001',
      subject: 'Sample delivery timing question',
      status: 'submitted',
      customerMessage: '',
      internalNotes: 'Staff-only note kept out of customer view.',
    },
  ]);
  const [returns, setReturns] = useState<PreviewModerationReturn[]>([
    {
      id: 'ret_pv_1',
      referenceCode: 'RET-PV-1001',
      orderNumber: 'ENSO-PV-1001',
      itemDetails: '1x organic muslin swaddle set (unopened)',
      status: 'submitted',
      approvedRefundBdt: null,
      customerMessage: '',
      internalNotes: 'Awaiting seal verification.',
    },
  ]);
  const [contacts, setContacts] = useState<PreviewModerationContact[]>([
    {
      id: 'cnt_pv_1',
      referenceCode: 'MSG-PV-1001',
      name: 'Sample Visitor',
      subject: 'Gift packaging inquiry',
      message: 'Do you include a plain cotton gift bag option?',
      status: 'new',
    },
  ]);

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'reviews', label: `Reviews (${reviews.length})` },
              { id: 'complaints', label: `Complaints (${complaints.length})` },
              { id: 'returns', label: `Returns (${returns.length})` },
              { id: 'inbox', label: `Inbox (${contacts.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[36px] rounded-md border px-3.5 text-xs font-medium cursor-pointer ${
                subTab === tab.id
                  ? 'border-[var(--color-accent)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] text-[var(--color-ink-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[var(--color-ink-muted)]">In-memory preview queues</p>
      </div>

      {subTab === 'reviews' && (
        <div className="space-y-3">
          <p className="text-xs text-[var(--color-ink-muted)]">
            Verified purchase status is server-derived and cannot be toggled by staff.
          </p>
          {reviews.map((r) => (
            <div key={r.id} className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4 sm:flex-row">
              <div>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  {r.reviewerName} · {r.rating}/5 · <span className="font-mono-code">{r.productSlug}</span> ·{' '}
                  {r.verifiedPurchase ? 'Verified' : 'Unverified'} · <span className="capitalize">{r.status}</span>
                </p>
                <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">{r.comment}</p>
              </div>
              {canWrite && (
                <div className="flex shrink-0 gap-2">
                  {REVIEW_STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => {
                        setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, status } : x)));
                        onNotice(`Preview review marked ${status}.`);
                      }}
                      className={`h-8 rounded-md border px-2.5 text-xs font-medium capitalize cursor-pointer ${
                        r.status === status
                          ? 'border-[var(--color-accent)] text-[var(--color-accent)]'
                          : 'border-[var(--color-border)] text-[var(--color-ink-secondary)]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === 'complaints' && (
        <div className="space-y-3">
          {complaints.map((c) => (
            <div key={c.id} className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
              <p className="font-mono-code text-xs font-semibold">{c.referenceCode} · {c.subject}</p>
              {canWrite && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <select
                    value={c.status}
                    onChange={(e) => {
                      const status = e.target.value as (typeof COMPLAINT_STATUSES)[number];
                      setComplaints((prev) => prev.map((x) => (x.id === c.id ? { ...x, status } : x)));
                      onNotice(`Preview complaint updated to ${status.replace(/_/g, ' ')}.`);
                    }}
                    className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 text-xs"
                  >
                    {COMPLAINT_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                  </select>
                  <input
                    type="text"
                    placeholder="Customer update"
                    value={c.customerMessage}
                    onChange={(e) =>
                      setComplaints((prev) => prev.map((x) => (x.id === c.id ? { ...x, customerMessage: e.target.value } : x)))
                    }
                    className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Staff-only internal note"
                    value={c.internalNotes}
                    onChange={(e) =>
                      setComplaints((prev) => prev.map((x) => (x.id === c.id ? { ...x, internalNotes: e.target.value } : x)))
                    }
                    className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-xs"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === 'returns' && (
        <div className="space-y-3">
          {returns.map((r) => (
            <div key={r.id} className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
              <p className="font-mono-code text-xs font-semibold">{r.referenceCode} · Order {r.orderNumber}</p>
              <p className="text-xs text-[var(--color-ink-secondary)]">{r.itemDetails}</p>
              {canWrite && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <select
                    value={r.status}
                    onChange={(e) => {
                      const status = e.target.value as (typeof RETURN_STATUSES)[number];
                      setReturns((prev) => prev.map((x) => (x.id === r.id ? { ...x, status } : x)));
                      onNotice(`Preview return updated to ${status.replace(/_/g, ' ')}.`);
                    }}
                    className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 text-xs"
                  >
                    {RETURN_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={1000000}
                    placeholder="Approved refund BDT"
                    value={r.approvedRefundBdt ?? ''}
                    onChange={(e) =>
                      setReturns((prev) =>
                        prev.map((x) =>
                          x.id === r.id
                            ? { ...x, approvedRefundBdt: e.target.value === '' ? null : Number(e.target.value) }
                            : x,
                        ),
                      )
                    }
                    className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-xs tabular-nums"
                  />
                  <input
                    type="text"
                    placeholder="Staff-only internal note"
                    value={r.internalNotes}
                    onChange={(e) =>
                      setReturns((prev) => prev.map((x) => (x.id === r.id ? { ...x, internalNotes: e.target.value } : x)))
                    }
                    className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-xs"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === 'inbox' && (
        <div className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]">
          {contacts.map((m) => (
            <div key={m.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  <span className="font-mono-code">{m.referenceCode}</span> · {m.name}
                </p>
                <p className="text-sm font-semibold">{m.subject}</p>
                <p className="text-sm text-[var(--color-ink-secondary)]">{m.message}</p>
              </div>
              {canWrite && (
                <select
                  aria-label={`Status for ${m.referenceCode}`}
                  value={m.status}
                  onChange={(e) => {
                    const status = e.target.value as (typeof CONTACT_STATUSES)[number];
                    setContacts((prev) => prev.map((x) => (x.id === m.id ? { ...x, status } : x)));
                    onNotice(`Preview inquiry marked ${status.replace(/_/g, ' ')}.`);
                  }}
                  className="h-9 shrink-0 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 text-xs"
                >
                  {CONTACT_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
