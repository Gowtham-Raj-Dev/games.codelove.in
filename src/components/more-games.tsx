import { ArrowUpRight, Gamepad2 } from "lucide-react";
import { voltarcUrl } from "@/lib/site";

/** "Want more games?" card: sends people who finished our games to VOLTARC (thousands of free browser games). */
export function MoreGamesBanner({ from, className = "" }: { from: string; className?: string }) {
  return (
    <section className={`flex flex-wrap items-center gap-4 rounded-2xl border-2 border-fg bg-surface px-5 py-5 sm:flex-nowrap sm:px-6 ${className}`}>
      <span className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-fg bg-accent-2 text-ink">
        <Gamepad2 className="size-6" />
      </span>
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="font-display text-lg font-bold tracking-wide text-fg uppercase sm:text-xl">Want more games?</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Play thousands more free games on <strong className="font-semibold text-fg">VOLTARC</strong>, our arcade: racing, puzzle, action, sports and more. No download, right in your browser.
        </p>
      </div>
      <a
        href={voltarcUrl(from)}
        className="btn-play inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 font-display font-bold tracking-wide whitespace-nowrap uppercase"
      >
        Play more games <ArrowUpRight className="size-4" />
      </a>
    </section>
  );
}
