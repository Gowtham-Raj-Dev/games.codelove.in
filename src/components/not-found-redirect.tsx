"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function NotFoundRedirect({ href = "/", label = "Back to Games Home", seconds = 3 }: { href?: string; label?: string; seconds?: number }) {
  const router = useRouter();
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    const tick = window.setInterval(() => setLeft((p) => (p <= 1 ? 0 : p - 1)), 1000);
    const timer = window.setTimeout(() => router.replace(href), seconds * 1000);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(timer);
    };
  }, [href, router, seconds]);

  return (
    <div className="mt-2 flex flex-col items-center gap-3">
      <p className="text-xs text-muted" aria-live="polite">Redirecting to homepage in {left}s…</p>
      <Link href={href} className="rounded-full bg-fg px-5 py-2 text-sm font-medium text-bg">
        {label}
      </Link>
    </div>
  );
}
