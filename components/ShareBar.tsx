"use client";

import { useEffect, useState } from "react";

/**
 * Share buttons: native share sheet (when available), X, Bluesky, Threads,
 * and copy-to-clipboard. `text` is the message, `url` the link to the result.
 */
export default function ShareBar({ text, url }: { text: string; url: string }) {
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && !!navigator.share);
  }, []);

  const full = `${text} ${url}`;
  const encodedFull = encodeURIComponent(full);

  const nativeShare = async () => {
    try {
      await navigator.share({ text, url });
    } catch {
      /* user dismissed the sheet */
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const linkClass =
    "rounded-md border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-gray-200 transition hover:border-emerald-400/50 hover:bg-emerald-400/10 active:scale-95";

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {canNativeShare && (
        <button onClick={nativeShare} className={linkClass}>
          📤 Share
        </button>
      )}
      <a
        className={linkClass}
        href={`https://x.com/intent/post?text=${encodedFull}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        𝕏 Post
      </a>
      <a
        className={linkClass}
        href={`https://bsky.app/intent/compose?text=${encodedFull}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        🦋 Bluesky
      </a>
      <a
        className={linkClass}
        href={`https://www.threads.net/intent/post?text=${encodedFull}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        @ Threads
      </a>
      <button onClick={copy} className={linkClass}>
        {copied ? "✓ Copied!" : "🔗 Copy link"}
      </button>
    </div>
  );
}
