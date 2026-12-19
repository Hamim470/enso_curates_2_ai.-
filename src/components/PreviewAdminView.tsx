import { useMemo, useState, type FormEvent } from 'react';
import { PREVIEW_PRODUCTS, formatBdt } from '../data/previewCatalog';
import {
  PreviewAdminContentPanel,
  PreviewAdminModerationPanel,
  PreviewAdminOrdersPanel,
} from './PreviewAdminOpsPanels';

type StaffRole = 'owner' | 'admin' | 'editor' | 'support';
type ProductStatus = 'draft' | 'published' | 'archived';

interface PreviewStaff {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  isActive: boolean;
}

interface PreviewAdminProduct {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  priceBdt: number;
  categoryName: string;
  stockQuantity: number;
  isAvailable: boolean;
  status: ProductStatus;
  sourceAuthorized: boolean;
}

export function PreviewAdminView({ onNavigate }: { onNavigate: (href: string) => void }) {
  // Pure in-memory preview state — never writes tokens or passwords to browser storage.
  const [staffList, setStaffList] = useState<PreviewStaff[]>([]);
  const [currentStaff, setCurrentStaff] = useState<PreviewStaff | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'content' | 'moderation' | 'staff'>('overview');

  const [setupName, setSetupName] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPass, setSetupPass] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [notice, setNotice] = useState('');

  const [products, setProducts] = useState<PreviewAdminProduct[]>(() =>
    PREVIEW_PRODUCTS.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      priceBdt: p.priceBdt,
      categoryName: p.categoryName,
      stockQuantity: 12,
      isAvailable: p.isAvailable,
      status: 'published',
      sourceAuthorized: true,
    })),
  );
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState({
    id: '',
    name: '',
    slug: '',
    shortDescription: '',
    priceBdt: '',
    categoryName: 'Essentials',
    stockQuantity: '10',
    status: 'draft' as ProductStatus,
    sourceAuthorized: false,
  });
  const [formError, setFormError] = useState('');

  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'admin' | 'editor' | 'support'>('editor');

  const needsSetup = staffList.length === 0;
  const canWriteCatalog = currentStaff?.role === 'owner' || currentStaff?.role === 'admin' || currentStaff?.role === 'editor';
  const canPublish = currentStaff?.role === 'owner' || currentStaff?.role === 'admin';
  const canAccessOrders = currentStaff?.role === 'owner' || currentStaff?.role === 'admin' || currentStaff?.role === 'support';
  const canAccessContent = currentStaff?.role === 'owner' || currentStaff?.role === 'admin' || currentStaff?.role === 'editor';
  const canAccessModeration = currentStaff?.role === 'owner' || currentStaff?.role === 'admin' || currentStaff?.role === 'support';
  const canManageStaff = currentStaff?.role === 'owner';

  const visibleTabs: Array<'overview' | 'products' | 'orders' | 'content' | 'moderation' | 'staff'> = [
    'overview',
    'products',
    ...(canAccessOrders ? (['orders'] as const) : []),
    ...(canAccessContent ? (['content'] as const) : []),
    ...(canAccessModeration ? (['moderation'] as const) : []),
    ...(canManageStaff ? (['staff'] as const) : []),
  ];

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q && !`${p.name} ${p.slug} ${p.categoryName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, query, statusFilter]);

  function handleSetup(event: FormEvent) {
    event.preventDefault();
    if (setupName.trim().length < 2 || !setupEmail.includes('@') || setupPass.length < 10) {
      setAuthError('Enter your name, a valid email, and a password of at least 10 characters.');
      return;
    }
    const owner: PreviewStaff = {
      id: 'st_owner',
      name: setupName.trim(),
      email: setupEmail.trim().toLowerCase(),
      role: 'owner',
      isActive: true,
    };
    setStaffList([owner]);
    setCurrentStaff(owner);
    setAuthError('');
    setNotice('Preview owner account claimed in memory. Initial setup is now locked.');
    setSetupName('');
    setSetupEmail('');
    setSetupPass('');
  }

  function handleLogin(event: FormEvent) {
    event.preventDefault();
    const match = staffList.find(
      (s) => s.email === loginEmail.trim().toLowerCase() && s.isActive,
    );
    if (!match || loginPass.length < 1) {
      setAuthError('Enter an active preview staff email and password.');
      return;
    }
    setCurrentStaff(match);
    setAuthError('');
    setLoginEmail('');
    setLoginPass('');
    setNotice('');
  }

  function openNewProduct() {
    setFormError('');
    setForm({
      id: '',
      name: '',
      slug: '',
      shortDescription: '',
      priceBdt: '',
      categoryName: 'Essentials',
      stockQuantity: '10',
      status: 'draft',
      sourceAuthorized: false,
    });
    setEditorOpen(true);
  }

  function openEditProduct(p: PreviewAdminProduct) {
    setFormError('');
    setForm({
      id: p.id,
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      priceBdt: String(p.priceBdt),
      categoryName: p.categoryName,
      stockQuantity: String(p.stockQuantity),
      status: p.status,
      sourceAuthorized: p.sourceAuthorized,
    });
    setEditorOpen(true);
  }

  function handleSaveProduct(event: FormEvent) {
    event.preventDefault();
    const name = form.name.trim();
    const slug = form.slug.trim().toLowerCase();
    const price = Number(form.priceBdt);
    const nextStatus = canPublish ? form.status : 'draft';

    if (name.length < 2 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !Number.isFinite(price) || price < 0) {
      setFormError('Enter a valid name, lowercase hyphenated slug, and non-negative BDT price.');
      return;
    }
    if (nextStatus === 'published' && !form.sourceAuthorized) {
      setFormError('Confirm verified catalog source authorization before publishing.');
      return;
    }

    if (form.id) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === form.id
            ? {
                ...p,
                name,
                slug,
                shortDescription: form.shortDescription.trim() || p.shortDescription,
                priceBdt: Math.round(price),
                categoryName: form.categoryName.trim() || 'Essentials',
                stockQuantity: Math.max(0, Math.floor(Number(form.stockQuantity || 0))),
                status: nextStatus,
                sourceAuthorized: form.sourceAuthorized,
              }
            : p,
        ),
      );
      setNotice('Product updated in preview workspace.');
    } else {
      setProducts((prev) => [
        {
          id: `prd_${Date.now()}`,
          name,
          slug,
          shortDescription: form.shortDescription.trim() || 'Curated family essential.',
          priceBdt: Math.round(price),
          categoryName: form.categoryName.trim() || 'Essentials',
          stockQuantity: Math.max(0, Math.floor(Number(form.stockQuantity || 0))),
          isAvailable: true,
          status: nextStatus,
          sourceAuthorized: form.sourceAuthorized,
        },
        ...prev,
      ]);
      setNotice('Product added in preview workspace.');
    }
    setEditorOpen(false);
    setFormError('');
  }

  function handleArchive(id: string) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'archived', isAvailable: false } : p)),
    );
    setNotice('Product archived safely.');
  }

  function handleAddStaff(event: FormEvent) {
    event.preventDefault();
    if (newStaffName.trim().length < 2 || !newStaffEmail.includes('@')) return;
    setStaffList((prev) => [
      ...prev,
      {
        id: `st_${Date.now()}`,
        name: newStaffName.trim(),
        email: newStaffEmail.trim().toLowerCase(),
        role: newStaffRole,
        isActive: true,
      },
    ]);
    setNewStaffName('');
    setNewStaffEmail('');
    setNotice('Preview staff member added.');
  }

  if (!currentStaff) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6 lg:py-16">
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
          <button type="button" onClick={() => onNavigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">
            Home
          </button>
          <span className="mx-2">/</span>
          <span aria-current="page" className="text-[var(--color-ink-secondary)]">Staff Admin</span>
        </nav>

        <header className="mt-6">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            Protected workspace · Interactive preview (in-memory only)
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)]">
            {needsSetup ? 'Claim initial owner account' : 'Staff sign in'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {needsSetup
              ? 'No staff accounts exist yet. Test the first-run owner claim flow here; live auth hashes passwords with scrypt on the Express API.'
              : 'Sign in with an active preview staff email. Sessions stay only in memory.'}
          </p>
        </header>

        {authError && (
          <p role="alert" className="mt-4 rounded-lg border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-4 py-2.5 text-xs text-[var(--color-error)]">
            {authError}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-4 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-2.5 text-xs text-[var(--color-ink)]">
            {notice}
          </p>
        )}

        {needsSetup ? (
          <form onSubmit={handleSetup} noValidate className="mt-6 space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
            <div>
              <label htmlFor="pv-setup-name" className="block text-xs font-semibold">Full name *</label>
              <input id="pv-setup-name" type="text" value={setupName} onChange={(e) => setSetupName(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="pv-setup-email" className="block text-xs font-semibold">Owner email *</label>
              <input id="pv-setup-email" type="email" value={setupEmail} onChange={(e) => setSetupEmail(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="pv-setup-pass" className="block text-xs font-semibold">Password (10+ characters) *</label>
              <input id="pv-setup-pass" type="password" value={setupPass} onChange={(e) => setSetupPass(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
            </div>
            <button type="submit" className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer">
              Create owner account
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} noValidate className="mt-6 space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
            <div>
              <label htmlFor="pv-login-email" className="block text-xs font-semibold">Email *</label>
              <input id="pv-login-email" type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="pv-login-pass" className="block text-xs font-semibold">Password *</label>
              <input id="pv-login-pass" type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
            </div>
            <button type="submit" className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer">
              Sign in
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            Interactive preview · {currentStaff.name} ({currentStaff.role})
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)]">
            Admin Workspace
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setCurrentStaff(null);
            setNotice('Signed out safely. In-memory session cleared.');
          }}
          className="inline-flex min-h-[40px] items-center rounded-md border border-[var(--color-border-strong)] px-4 text-xs font-medium hover:bg-[var(--color-surface-subtle)] cursor-pointer"
        >
          Sign out
        </button>
      </header>

      <div role="tablist" className="mt-6 flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-3">
        {visibleTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`min-h-[38px] rounded-md px-4 text-sm font-medium capitalize cursor-pointer ${
              activeTab === tab
                ? 'bg-[var(--color-accent)] text-white'
                : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {notice && (
        <p role="status" className="mt-5 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-2.5 text-xs text-[var(--color-ink)]">
          {notice}
        </p>
      )}

      {activeTab === 'overview' && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: 'Total products', value: products.length },
            { label: 'Published', value: products.filter((p) => p.status === 'published').length },
            { label: 'Drafts', value: products.filter((p) => p.status === 'draft').length },
            { label: 'Archived', value: products.filter((p) => p.status === 'archived').length },
            { label: 'Staff accounts', value: staffList.length },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
              <p className="text-xs text-[var(--color-ink-muted)]">{stat.label}</p>
              <p className="mt-2 font-display text-2xl font-semibold tabular-nums">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input type="search" placeholder="Search products..." value={query} onChange={(e) => setQuery(e.target.value)} className="h-10 w-60 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | ProductStatus)} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            {canWriteCatalog && (
              <button type="button" onClick={openNewProduct} className="inline-flex min-h-[40px] items-center rounded-md bg-[var(--color-accent)] px-4 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer">
                New product
              </button>
            )}
          </div>

          {editorOpen && (
            <form onSubmit={handleSaveProduct} noValidate className="space-y-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">{form.id ? 'Edit product' : 'Create product'}</h2>
                <button type="button" onClick={() => setEditorOpen(false)} className="text-xs hover:underline cursor-pointer">Cancel</button>
              </div>
              {formError && <p role="alert" className="text-xs text-[var(--color-error)]">{formError}</p>}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input type="text" placeholder="Product name *" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                <input type="text" placeholder="product-slug *" value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono-code text-xs" />
                <input type="number" min={0} placeholder="Price BDT *" value={form.priceBdt} onChange={(e) => setForm((p) => ({ ...p, priceBdt: e.target.value }))} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm tabular-nums" />
                <select value={canPublish ? form.status : 'draft'} disabled={!canPublish} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as ProductStatus }))} className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                  <option value="draft">Draft</option>
                  {canPublish && <option value="published">Published</option>}
                  {canPublish && <option value="archived">Archived</option>}
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={form.sourceAuthorized} onChange={(e) => setForm((p) => ({ ...p, sourceAuthorized: e.target.checked }))} className="accent-[var(--color-accent)]" />
                <span>Verified source authorization confirmed (required to publish)</span>
              </label>
              <button type="submit" className="inline-flex min-h-[40px] items-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white cursor-pointer">
                Save product
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
              <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{p.name}</p>
                      <p className="font-mono-code text-xs text-[var(--color-ink-muted)]">{p.slug}</p>
                    </td>
                    <td className="px-4 py-3 tabular-nums">{formatBdt(p.priceBdt)}</td>
                    <td className="px-4 py-3 capitalize">{p.status}</td>
                    <td className="px-4 py-3 text-xs">{p.sourceAuthorized ? 'Authorized' : 'Pending'}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {canWriteCatalog && (
                        <button type="button" onClick={() => openEditProduct(p)} className="mr-3 text-xs font-medium text-[var(--color-accent)] hover:underline cursor-pointer">
                          Edit
                        </button>
                      )}
                      {canPublish && p.status !== 'archived' && (
                        <button type="button" onClick={() => handleArchive(p.id)} className="text-xs font-medium text-[var(--color-error)] hover:underline cursor-pointer">
                          Archive
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && canAccessOrders && (
        <PreviewAdminOrdersPanel canWrite={canAccessOrders} onNotice={setNotice} />
      )}

      {activeTab === 'content' && canAccessContent && (
        <PreviewAdminContentPanel
          canWrite={canAccessContent}
          canPublish={canPublish}
          onNotice={setNotice}
        />
      )}

      {activeTab === 'moderation' && canAccessModeration && (
        <PreviewAdminModerationPanel canWrite={canAccessModeration} onNotice={setNotice} />
      )}

      {activeTab === 'staff' && canManageStaff && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
              <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
                {staffList.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{s.name}</p>
                      <p className="text-xs text-[var(--color-ink-muted)]">{s.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize">{s.role}</td>
                    <td className="px-4 py-3">{s.isActive ? 'Active' : 'Inactive'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleAddStaff} className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-semibold">Add staff member</h2>
            <input type="text" placeholder="Name *" value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
            <input type="email" placeholder="Email *" value={newStaffEmail} onChange={(e) => setNewStaffEmail(e.target.value)} className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
            <select value={newStaffRole} onChange={(e) => setNewStaffRole(e.target.value as 'admin' | 'editor' | 'support')} className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
              <option value="admin">Admin (can publish)</option>
              <option value="editor">Editor (drafts only)</option>
              <option value="support">Support (orders &amp; moderation)</option>
            </select>
            <button type="submit" className="inline-flex min-h-[40px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] text-sm font-medium text-white cursor-pointer">
              Add staff
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
