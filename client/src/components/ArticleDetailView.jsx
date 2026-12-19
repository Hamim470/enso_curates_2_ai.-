"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { fetchArticleDetail } from "@/lib/content";
import Breadcrumbs from "./Breadcrumbs";
import { useSitePreferences } from "./SitePreferencesProvider";
import { ErrorState, LoadingState } from "./StatePanels";

export default function ArticleDetailView({ slug }) {
  const { lang } = useSitePreferences();
  const [status, setStatus] = useState("loading");
  const [article, setArticle] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [errorInfo, setErrorInfo] = useState(null);

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorInfo(null);
    const result = await fetchArticleDetail(slug);
    if (!result.ok || result.body.success !== true) {
      if (result.status === 404) {
        setStatus("not-found");
        return;
      }
      setStatus("error");
      setErrorInfo({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not load this article right now.",
        requestId: result.requestId,
      });
      return;
    }
    setArticle(result.body.data?.article || null);
    setRelatedArticles(Array.isArray(result.body.data?.relatedArticles) ? result.body.data.relatedArticles : []);
    setStatus(result.body.data?.article ? "success" : "not-found");
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (status === "loading") return <LoadingState label="Loading article..." />;

  if (status === "not-found") {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
        <p className="font-mono text-xs text-[var(--color-ink-muted)]">404</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[var(--color-ink)]">
          Article not found
        </h1>
        <p className="mt-3 text-sm text-[var(--color-ink-secondary)]">
          This guide is not published or may have moved.
        </p>
        <Link
          href="/parents"
          className="mt-6 inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white"
        >
          Back to Parents
        </Link>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to load article"
          message={errorInfo?.message}
          requestId={errorInfo?.requestId}
          onRetry={load}
        />
      </div>
    );
  }

  const title = lang === "bn" && article.titleBn ? article.titleBn : article.title;

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-16">
      <Breadcrumbs items={[{ label: lang === "bn" ? "অভিভাবক কর্নার" : "Parents", href: "/parents" }]} />

      <header className="mt-6 border-b border-[var(--color-border)] pb-8">
        <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
          {article.categoryLabel} · {article.readingTimeMinutes} min read
          {article.isDemo ? " · Sample fixture" : ""}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl [text-wrap:balance]">
          {title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--color-ink-secondary)]">
          {article.excerpt}
        </p>

        {article.isExpertReviewed && article.reviewer && (
          <div className="mt-5 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-3 text-sm">
            <p className="font-semibold text-[var(--color-success)]">Expert-reviewed</p>
            <p className="mt-0.5 text-[var(--color-ink)]">
              {article.reviewer.name} — {article.reviewer.credentials}
            </p>
          </div>
        )}
      </header>

      {article.coverImageUrl && (
        <div className="mt-8 aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--color-surface-subtle)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.coverImageUrl}
            alt={article.coverImageAlt || title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Structured plain-text sections — zero raw HTML rendering */}
      <div className="mt-8 space-y-7 text-base leading-[1.75] text-[var(--color-ink-secondary)]">
        {(article.sections || []).map((section, idx) => (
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
        <aside className="mt-10 rounded-lg border border-[var(--color-info-border)] bg-[var(--color-info-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink)]">
          {article.disclaimer}
        </aside>
      )}

      {article.relatedProductSlugs?.length > 0 && (
        <section className="mt-10 border-t border-[var(--color-border)] pt-6">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">Mentioned products</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {article.relatedProductSlugs.map((productSlug) => (
              <Link
                key={productSlug}
                href={`/products/${encodeURIComponent(productSlug)}`}
                className="text-sm font-medium text-[var(--color-accent)] underline underline-offset-4"
              >
                {productSlug.replace(/-/g, " ")} →
              </Link>
            ))}
          </div>
        </section>
      )}

      {relatedArticles.length > 0 && (
        <section className="mt-12 border-t border-[var(--color-border)] pt-8">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
            Related reading
          </h2>
          <ul className="mt-4 space-y-3">
            {relatedArticles.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/parents/${encodeURIComponent(item.slug)}`}
                  className="text-base font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)]"
                >
                  {lang === "bn" && item.titleBn ? item.titleBn : item.title} →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
