import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Download, Gamepad2, Hourglass, Keyboard, ListChecks, Music, Play, Smartphone } from "lucide-react";
import { ApkDownloadLink } from "@/components/apk-downloads";
import { AppStats } from "@/components/app-stats";
import { ComingSoonArt, GameCard } from "@/components/game-card";
import { GameTrailer } from "@/components/game-trailer";
import { JsonLd } from "@/components/json-ld";
import { MoreGamesBanner } from "@/components/more-games";
import { asset } from "@/lib/asset";
import { androidApp } from "@/lib/game-apps";
import { formatBytes, formatNumber } from "@/lib/catalog";
import { gameDisplayClass } from "@/lib/game-fonts";
import { gameDownloadBytes, gameModels } from "@/lib/game-models";
import { GAME_BUTTONS, GAME_SHORTCUTS, gameTitle, games, genreTitle, getGame } from "@/lib/games";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl, GAME_CREDIT, MODELS_SITE, modelsUrl, SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return games.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) return {};
  const credits = { authors: [{ name: SITE.author, url: SITE.authorUrl }], creator: SITE.author, publisher: SITE.brand };
  if (game.comingSoon) {
    return {
      ...pageMetadata({ title: `${game.title} — Coming Soon`, description: game.description, path: `/${game.slug}/` }),
      ...credits,
      // Placeholder until the game ships: kept out of Google so it doesn't count as thin content.
      robots: { index: false, follow: true },
    };
  }
  const name = game.title.toLowerCase();
  const genre = genreTitle(game).toLowerCase();
  const app = androidApp(game.slug);
  const extraAliases =
    game.slug === "cannon-cove"
      ? ["cannon game", "cannon ship battle", "pirate cannon game", "cannon battle online"]
      : game.slug === "turbo-karts"
        ? ["kart game", "cart racing game", "3d kart racing free"]
        : game.slug === "aisle-zero"
          ? ["shopping cart horror game", "supermarket horror game"]
          : [];
  return {
    ...pageMetadata({
      title: gameTitle(game),
      description: `Play ${game.title} free online — no download, no sign-up. ${game.description} ${GAME_CREDIT}.`,
      path: `/${game.slug}/`,
      image: { url: game.cover, alt: `${game.title} gameplay` },
      keywords: [
        game.title,
        `${name} game`,
        `play ${name} online`,
        `${name} free`,
        ...extraAliases,
        ...(app ? [`${name} apk`, `${name} android`] : []),
        `free 3D ${genre} game`,
        `free ${genre} game`,
        `${genre} game online`,
        "free 3D games online",
        "free 3D games",
        "3D games",
        "3d games free no download",
        "free games",
        "games",
        "free games online",
        "free online games no download",
        `${SITE.author} games`,
        SITE.brand,
        ...game.collections,
      ],
    }),
    ...credits,
  };
}

function Kbd({ children }: { children: string }) {
  return <kbd className="rounded-md border border-line-strong border-b-2 bg-elevated px-1.5 py-0.5 font-mono text-[11px] text-fg">{children}</kbd>;
}

function Steps({ lines, accent, className = "" }: { lines: string[]; accent: string; className?: string }) {
  return (
    <ol className={`mt-5 space-y-3 ${className}`}>
      {lines.map((line, i) => (
        <li key={line} className="flex gap-3 text-sm leading-relaxed text-muted">
          <span className="grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold text-black/80" style={{ background: accent }}>
            {i + 1}
          </span>
          {line}
        </li>
      ))}
    </ol>
  );
}

export default async function GameDetailsPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  const models = gameModels(game);
  const bytes = gameDownloadBytes(game);
  const packs = [...new Map(models.map((m) => [m.collectionKey, m.collection])).entries()];
  const withThumbs = models.filter((m) => m.thumb);
  const shown = withThumbs.slice(0, 48);
  const playable = games.filter((g) => !g.comingSoon);
  const selfIdx = playable.findIndex((g) => g.slug === game.slug);
  const pool = playable.filter((g) => g.slug !== game.slug);
  const start = selfIdx >= 0 ? selfIdx % Math.max(1, pool.length) : 0;
  const others = Array.from({ length: Math.min(6, pool.length) }, (_, i) => pool[(start + i) % pool.length]);
  const playHref = `/${game.slug}/play/`;
  const soon = game.comingSoon === true;
  const app = soon ? null : androidApp(game.slug);
  const trailer = soon ? null : game.trailer;
  const isMultiplayer = /\b(online|multiplayer|friends)\b/i.test(`${game.tagline} ${game.description}`);
  const gameFaqs = [
    {
      q: `Is ${game.title} free to play online?`,
      a: `Yes. ${game.title} is 100% free to play right in your browser on games.codelove.in with no download, no sign-up and no in-app purchases.`,
    },
    {
      q: `Can I play ${game.title} on mobile and PC?`,
      a: app
        ? `Yes. ${game.title} supports keyboard/mouse on PC, touch controls in mobile browsers, and can also be downloaded as a free Android APK (${app.version}).`
        : `Yes. ${game.title} works on desktop keyboards and mice as well as mobile touch screens directly in your browser.`,
    },
    {
      q: `How do you play ${game.title}?`,
      a: game.howTo.slice(0, 2).join(" "),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10">
      <JsonLd
        data={[
          ...(soon
            ? []
            : [
                {
                  "@context": "https://schema.org",
                  "@type": "VideoGame",
                  "@id": `${absoluteUrl(`/${game.slug}/`)}#game`,
                  name: game.title,
                  description: game.description,
                  url: absoluteUrl(`/${game.slug}/`),
                  mainEntityOfPage: absoluteUrl(`/${game.slug}/`),
                  image: absoluteUrl(game.cover),
                  genre: game.genre,
                  gamePlatform: app ? ["Web browser", "Android"] : "Web browser",
                  applicationCategory: "Game",
                  operatingSystem: app ? "Any (browser), Android (app)" : "Any (WebGL2 browser)",
                  playMode: isMultiplayer ? ["SinglePlayer", "MultiPlayer"] : "SinglePlayer",
                  isAccessibleForFree: true,
                  offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
                  author: { "@id": `${SITE.authorUrl}/#person` },
                  creator: { "@id": `${SITE.authorUrl}/#person` },
                  publisher: { "@id": "https://codelove.in/#organization" },
                  ...(trailer ? { trailer: { "@id": absoluteUrl(trailer.src) } } : {}),
                },
              ]),
          ...(trailer
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "VideoObject",
                  "@id": absoluteUrl(trailer.src),
                  // same title and date as its <video:video> entry in scripts/build-sitemap.mjs
                  name: `${game.title} — free 3D game by CodeLove (gameplay trailer)`,
                  description: `${game.tagline} ${game.description} Play it free in your browser on games.codelove.in, part of CodeLove.`,
                  thumbnailUrl: absoluteUrl(trailer.poster),
                  contentUrl: absoluteUrl(trailer.hd ?? trailer.src),
                  embedUrl: absoluteUrl(`/${game.slug}/`),
                  uploadDate: "2026-10-07",
                  duration: `PT${trailer.seconds}S`,
                  inLanguage: "en",
                  isFamilyFriendly: true,
                  keywords: ["CodeLove", "free 3D games", game.title, game.genre].join(", "),
                  author: { "@id": `${SITE.authorUrl}/#person` },
                  publisher: { "@id": "https://codelove.in/#organization" },
                },
              ]
            : []),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: gameFaqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Games", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: game.title, item: absoluteUrl(`/${game.slug}/`) },
            ],
          },
        ]}
      />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-sm text-subtle">
        <Link href="/" className="hover:text-fg">
          Games
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-muted">{game.title}</span>
      </nav>

      {/* Hero: cover beside the title, tagline and play/download buttons; the longer copy sits below. */}
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
        {soon ? (
          <div className="relative aspect-[1200/630] overflow-hidden rounded-3xl border border-line">
            <ComingSoonArt game={game} titleClass="text-5xl sm:text-7xl" />
          </div>
        ) : trailer ? (
          <GameTrailer game={{ ...game, trailer }} playHref={playHref} />
        ) : (
          <Link
            href={playHref}
            className="group relative block aspect-[1200/630] overflow-hidden rounded-3xl border border-line bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset(game.cover)}
              alt={`${game.title} gameplay`}
              width={1200}
              height={630}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent transition group-hover:from-black/60" />
            <span
              className="absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-black/80 shadow-2xl shadow-black/50 transition duration-300 group-hover:scale-110"
              style={{ background: game.accent }}
            >
              <Play className="size-8 translate-x-0.5 fill-current" />
            </span>
          </Link>
        )}

        <div className="space-y-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.14em] text-muted uppercase">
            <Gamepad2 className="size-4" /> {game.genre}
          </p>
          <h1 className={`text-4xl text-fg sm:text-6xl ${gameDisplayClass(game.slug)}`} style={{ textShadow: `3px 3px 0 ${game.accent}` }}>
            {game.title}
          </h1>
          <p className="text-lg font-medium text-fg">{game.tagline}</p>
          <p className="text-sm text-muted">
            Created by{" "}
            <a href={SITE.authorUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-fg hover:underline">
              {SITE.author}
            </a>{" "}
            · Published by{" "}
            <Link href="/" className="font-medium text-fg hover:underline">
              {SITE.brand}
            </Link>
          </p>
          {soon ? (
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="inline-flex items-center gap-2 rounded-full border-2 border-fg bg-surface px-6 py-3 text-base font-bold text-fg"
              >
                <Hourglass className="size-5" /> Coming soon
              </span>
              <span className="text-sm text-subtle">Still being built — check back soon.</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={playHref}
                className="inline-flex items-center gap-2 rounded-full border-2 border-fg px-7 py-3.5 text-base font-bold text-ink shadow-[0_5px_0_var(--color-fg)] transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-1 active:shadow-[0_1px_0_var(--color-fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                style={{ background: game.accent }}
              >
                <Play className="size-5 fill-current" /> Play now — free
              </Link>
              {app ? (
                <ApkDownloadLink
                  slug={game.slug}
                  version={app.version}
                  href={asset(app.apk)}
                  filename={`${game.slug}-${app.version}.apk`}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-fg bg-surface px-6 py-3 text-base font-bold text-fg transition hover:bg-accent-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Download className="size-5" /> Download for Android
                </ApkDownloadLink>
              ) : (
                <span className="text-sm text-subtle">No download · no sign-up</span>
              )}
            </div>
          )}
          {app && (
            <div className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl text-black/80" style={{ background: game.accent }}>
                  <Smartphone className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg">{game.title} for Android</p>
                  <p className="text-xs text-subtle">
                    v{app.version} · {formatBytes(app.bytes)} APK · Android {app.minAndroid}+ · landscape, full screen · plays offline
                  </p>
                </div>
              </div>
              <AppStats slug={game.slug} title={game.title} />
            </div>
          )}
        </div>
      </section>

      {/* About */}
      <section className="mt-8 space-y-4">
        <p className="leading-relaxed text-muted">{game.description}</p>
        <ul className="flex flex-wrap gap-2 text-xs text-muted">
          <li className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5">
            <Keyboard className="size-3.5" /> Keyboard & mouse
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5">
            <Smartphone className="size-3.5" /> {app ? "Touch screens · Android app" : "Touch screens"}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5">
            <Music className="size-3.5" /> Music: “{game.music}”
          </li>
          {bytes > 0 && !soon && (
            <li className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5">
              <Download className="size-3.5" /> {formatBytes(bytes)} of models
            </li>
          )}
        </ul>
      </section>

      {/* Features */}
      <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {game.features.map((f) => (
          <div key={f} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 text-sm font-medium text-fg">
            <span className="size-2 shrink-0 rounded-full" style={{ background: game.accent }} />
            {f}
          </div>
        ))}
      </section>

      {/* How to play + controls. Touch screens (pointer-coarse) get their own tips, gestures and buttons. */}
      <section className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-line bg-surface p-6 sm:p-7">
          <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <ListChecks className="size-5 text-accent" /> How to play
          </h2>
          {game.touchHowTo ? (
            <>
              <Steps lines={game.howTo} accent={game.accent} className="pointer-coarse:hidden" />
              <Steps lines={game.touchHowTo} accent={game.accent} className="hidden pointer-coarse:block" />
            </>
          ) : (
            <Steps lines={game.howTo} accent={game.accent} />
          )}
        </div>

        <div className="rounded-3xl border border-line bg-surface p-6 sm:p-7">
          <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <span className="contents pointer-coarse:hidden">
              <Keyboard className="size-5 text-accent" /> Controls
            </span>
            <span className="hidden pointer-coarse:contents">
              <Smartphone className="size-5 text-accent" /> Touch controls
            </span>
          </h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-subtle">
                  <th className="pb-2 font-medium">Action</th>
                  <th className="pb-2 font-medium pointer-coarse:hidden">Keyboard / mouse</th>
                  <th className="pb-2 font-medium">Touch</th>
                </tr>
              </thead>
              <tbody>
                {game.controls.map((c) => (
                  <tr key={c.action} className={`border-b border-line/60 last:border-0 ${c.touch ? "" : "pointer-coarse:hidden"}`}>
                    <td className="py-2.5 pr-3 font-medium text-fg">{c.action}</td>
                    <td className="py-2.5 pr-3 pointer-coarse:hidden">
                      <span className="flex flex-wrap gap-1">
                        {c.keys.map((k) => (
                          <Kbd key={k}>{k}</Kbd>
                        ))}
                      </span>
                    </td>
                    <td className="py-2.5 text-muted pointer-coarse:text-fg">{c.touch ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!game.ownShell && (
            <>
              <h3 className="mt-6 mb-2 hidden text-xs font-semibold tracking-wide text-subtle uppercase pointer-coarse:block">Buttons in every game</h3>
              <p className="-mt-1 mb-2 hidden text-xs text-subtle pointer-coarse:block">In the top corner of the screen, or in the pause or settings menu.</p>
              <ul className="hidden gap-1.5 pointer-coarse:grid sm:grid-cols-2">
                {GAME_BUTTONS.filter((b) => !b.fullscreen).map(({ action, icon: Icon }) => (
                  <li key={action} className="flex items-center gap-2.5 rounded-xl bg-elevated px-3 py-2 text-xs text-muted">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-line-strong bg-surface text-fg">
                      <Icon className="size-4" />
                    </span>
                    {action}
                  </li>
                ))}
              </ul>
              <h3 className="mt-6 mb-2 text-xs font-semibold tracking-wide text-subtle uppercase pointer-coarse:hidden">Shortcuts in every game</h3>
              <ul className="grid gap-1.5 pointer-coarse:hidden sm:grid-cols-2">
                {GAME_SHORTCUTS.map((s) => (
                  <li key={s.action} className="flex items-center justify-between gap-2 rounded-xl bg-elevated px-3 py-2 text-xs text-muted">
                    {s.action}
                    <span className="flex gap-1">
                      {s.keys.map((k) => (
                        <Kbd key={k}>{k}</Kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      {/* Models used */}
      {models.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Built with {formatNumber(models.length)} models from {MODELS_SITE.name}</h2>
              <p className="mt-1 text-sm text-muted">
                {game.modelsIntro ?? `Every 3D model in ${game.title} comes from`}{" "}
                {packs.map(([key, name], i) => (
                  <span key={key}>
                    {i > 0 && (i === packs.length - 1 ? " and " : ", ")}
                    <a href={modelsUrl(`/models/collection/${key}/`)} className="text-fg underline-offset-2 hover:underline">
                      {name}
                    </a>
                  </span>
                ))}
                . Click any model to view and download it.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
            {shown.map((m) => (
              <a
                key={m.slug}
                href={modelsUrl(`/models/${m.slug}/`)}
                title={`${m.title} — ${m.collection}`}
                className="group relative grid aspect-square place-items-center overflow-hidden rounded-xl border border-line bg-surface transition hover:border-line-strong"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(m.thumb!.src)}
                  alt={m.title}
                  width={96}
                  height={96}
                  loading="lazy"
                  decoding="async"
                  className="h-[82%] w-[82%] object-contain transition-transform duration-300 group-hover:scale-110"
                />
              </a>
            ))}
          </div>
          {withThumbs.length > shown.length && <p className="mt-3 text-sm text-subtle">+ {withThumbs.length - shown.length} more models</p>}
        </section>
      )}

      {/* Per-game FAQ */}
      <section className="mt-12">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{game.title} — FAQ</h2>
        <dl className="mt-4 grid gap-4 md:grid-cols-3">
          {gameFaqs.map(({ q, a }) => (
            <div key={q} className="rounded-2xl border border-line bg-surface p-5">
              <dt className="font-semibold text-fg">{q}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* More games */}
      <section className="mt-16">
        <div className="mb-4 flex items-end justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">More games</h2>
          <Link href="/" className="text-sm text-muted hover:text-fg">
            More free 3D games →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((g) => (
            <GameCard key={g.slug} game={g} modelCount={gameModels(g).length} android={!!androidApp(g.slug)} />
          ))}
        </div>
      </section>

      <MoreGamesBanner from={`game_${game.slug}`} className="mt-10" />
    </div>
  );
}
