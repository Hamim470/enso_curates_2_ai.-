"use client";

import { ErrorState } from "@/components/StatePanels";

export default function GlobalError({ error, reset }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <ErrorState
        title="We hit an unexpected issue"
        message={error?.digest ? "Please try loading this page again." : "An unexpected error occurred while displaying this page."}
        requestId={error?.digest}
        onRetry={reset}
      />
    </div>
  );
}
