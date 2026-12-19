"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { fetchVideoDetail, formatDuration } from "@/lib/content";
import Breadcrumbs from "./Breadcrumbs";
import { useSitePreferences } from "./SitePreferencesProvider";
import { ErrorState, LoadingState } from "./StatePanels";

export default function VideoDetailView({ slug }) {
  const { lang } = useSitePreferences();
  const [status, setStatus] = useState("loading");
  const [video, setVideo] = useState(null);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [errorInfo, setErrorInfo] = useState(null);
  const [playing, setPlaying] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorInfo(null);
    setPlaying(false);
    const result = await fetchVideoDetail(slug);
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
            : "Could not load this video right now.",
        requestId: result.requestId,
      });
      return;
    }
    setVideo(result.body.data?.video || null);
    setRelatedVideos(Array.isArray(result.body.data?.relatedVideos) ? result.body.data.relatedVideos : []);
    setStatus(result.body.data?.video ? "success" : "not-found");
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (status === "loading") return <LoadingState label="Loading video..." />;

  if (status === "not-found") {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
        <p className="font-mono text-xs text-[var(--color-ink-muted)]">404</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[var(--color-ink)]">
          Video not found
        </h1>
        <Link
          href="/videos"
          className="mt-6 inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white"
        >
          Back to Videos
        </Link>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to load video"
          message={errorInfo?.message}
          requestId={errorInfo?.requestId}
          onRetry={load}
        />
      </div>
    );
  }

  const title = lang === "bn" && video.titleBn ? video.titleBn : video.title;
  const duration = formatDuration(video.durationSeconds);
  const isShort = video.format === "short";
  const embedSrc = `${video.embedUrl}&autoplay=1`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <Breadcrumbs items={[{ label: lang === "bn" ? "ভিডিও" : "Videos", href: "/videos" }]} />

      <div className="mt-6">
        <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
          {video.categoryLabel} · {isShort ? "Vertical Short (9:16)" : "Landscape (16:9)"}
          {duration ? ` · ${duration}` : ""}
          {video.isDemo ? " · Sample fixture" : ""}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {title}
        </h1>
      </div>

      {/* Click-to-load privacy-enhanced YouTube facade */}
      <div className={`mt-8 ${isShort ? "mx-auto max-w-sm" : "w-full"}`}>
        <div
          className={`relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-[#16201f] ${
            isShort ? "aspect-[9/16]" : "aspect-video"
          }`}
        >
          {playing ? (
            <iframe
              src={embedSrc}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play video: ${title}`}
              className="group relative flex h-full w-full items-center justify-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={video.thumbnailUrl}
                alt={title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16201f]/75 via-[#16201f]/25 to-transparent" />
              <span className="absolute flex flex-col items-center gap-3">
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white text-[var(--color-accent)] shadow-md transition-transform group-hover:scale-105">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="ml-0.5 h-7 w-7">
                    <path d="M6.5 4.8v10.4L15 10 6.5 4.8Z" />
                  </svg>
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

      {video.relatedProductSlugs?.length > 0 && (
        <section className="mt-8 border-t border-[var(--color-border)] pt-6">
          <h2 className="text-sm font-semibold text-[var(--color-ink)]">Featured products</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {video.relatedProductSlugs.map((productSlug) => (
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

      {relatedVideos.length > 0 && (
        <section className="mt-12 border-t border-[var(--color-border)] pt-8">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
            More videos
          </h2>
          <ul className="mt-4 space-y-3">
            {relatedVideos.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/videos/${encodeURIComponent(item.slug)}`}
                  className="text-base font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)]"
                >
                  {lang === "bn" && item.titleBn ? item.titleBn : item.title} →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
