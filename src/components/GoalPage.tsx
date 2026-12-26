"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import Logo from "./Logo";
import { Play, Sparkle, X, Zap } from "lucide-react";
import { before, examples, lengths, startLink, type Film, type FilmAudience, type FilmTier } from "@/lib/films";
import s from "./GoalPage.module.css";

const versions = {
  all: {
    tag: "New Year’s resolutions",
    title: "See yourself", ending: "reach your goals.",
    intro: "Upload a selfie and tell us your dream. We’ll turn it into a short AI video of you making it happen.",
    film: "girl-finish", picks: ["keys", "guy-finish", "cafe"],
  },
  girl: {
    tag: "For That Girl",
    title: "See yourself", ending: "living your dream.",
    intro: "Your first home. Your first marathon. Send a selfie and your New Year’s resolution, and we’ll make an AI video of you achieving it.",
    film: "keys", picks: ["girl-finish", "keys"],
  },
  guy: {
    tag: "For That Guy",
    title: "See yourself", ending: "go the distance.",
    intro: "A first marathon. A business of your own. Send a selfie and your New Year’s goal, and we’ll make an AI video of you pulling it off.",
    film: "guy-finish", picks: ["cafe", "guy-finish"],
  },
} as const;

export function Wordmark() {
  return <Link className={s.logo} href="/" aria-label="DreamLifeCheck home">
    <Logo size={40} />
  </Link>;
}

export function Sample({ film, hero = false }: { film: Film; hero?: boolean }) {
  const current = examples[film];
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  return <>
    <button type="button" className={hero ? s.feature : s.thumbnail}
      aria-label={"Play " + current.title + ", 20-second AI photo montage"}
      onClick={() => {
        dialog.current?.showModal();
        player.current?.play().catch(() => { /* Native controls allow manual playback. */ });
      }}>
      <Image unoptimized src={"/goals/" + film + ".webp"} alt={current.description} priority={hero}
        width={1320} height={743} className={s.poster} />
      <span className={s.play}><Play size={hero ? 29 : 19} fill="currentColor" strokeWidth={1} /></span>
      <span className={s.time}>0:20</span>
      <span className={s.polaroid}>
        <Image unoptimized src={before[current.person]} width={180} height={180}
          alt="Before, the original selfie" priority={hero} />
        {hero && <span>Before</span>}
      </span>
      {hero && <>
        <span className={s.after}>After <Sparkle size={13} fill="currentColor" /></span>
        <span className={s.caption}>{current.title}</span>
      </>}
    </button>
    <dialog ref={dialog} className={s.modal} aria-label={current.title}
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      onClose={() => player.current?.pause()}>
      <div>
        <div className={s.modalTitle}><strong>{current.title}</strong>
          <button type="button" aria-label="Close video" onClick={() => dialog.current?.close()}><X /></button>
        </div>
        <video ref={player} src={"/goals/" + film + ".mp4"} controls playsInline preload="none"
          poster={"/goals/" + film + ".webp"} aria-label={current.description} onError={() => setUnavailable(true)} />
        <p>{unavailable ? current.description : "AI photo montage · 20 seconds · Original music"}</p>
      </div>
    </dialog>
  </>;
}

export default function GoalPage({ audience }: { audience: FilmAudience }) {
  const page = versions[audience];
  const start = startLink(audience);
  const photos = audience === "all" ? "/photos" : "/for-that-" + audience + "/photos";
  return <div className={s.page} data-collection={audience}>
    <header className={s.header}>
      <nav className={s.wrap} aria-label="Main">
        <Wordmark />
        <div className={s.nav}>
          <a href="#examples">Examples</a>
          <a href="#how">How it works</a>
          <a href="#pricing">Pricing</a>
        </div>
        <Link href={start} className={s.action}><Zap aria-hidden="true" size={17} fill="currentColor" /> Start with a photo</Link>
      </nav>
    </header>
    <main>
      <section className={s.wrap + " " + s.hero}>
        <div className={s.copy}>
          <span className={s.eyebrow}><Sparkle fill="currentColor" size={15} />{page.tag}</span>
          <h1>{page.title}<br /><em>{page.ending}</em></h1>
          <p>{page.intro}</p>
          <div className={s.buttons}>
            <Link href={start} className={s.action}><Zap aria-hidden="true" size={17} fill="currentColor" /> Start with a photo</Link>
            <a className={s.outline} href="#examples">See examples</a>
          </div>
          <small>From $24 <b>·</b> One-time payment</small>
        </div>
        <div className={s.heroFilm}><Sample film={page.film} hero /></div>
      </section>
      <section className={s.examples} id="examples">
        <div className={s.wrap}>
          <h2>One selfie. <em>A big moment.</em></h2>
          <p>Play a 20-second preview made with AI photos and music.</p>
          <div className={s.gallery}>
            {page.picks.map(film => <article key={film}>
              <Sample film={film} />
              <h3>{examples[film].title}</h3>
            </article>)}
          </div>
          <nav className={s.audiences} aria-label="Collections">
            <Link aria-current={audience === "guy" ? "page" : undefined} href="/for-that-guy">For That Guy</Link>
            <span>✦</span>
            <Link aria-current={audience === "girl" ? "page" : undefined} href="/for-that-girl">For That Girl</Link>
          </nav>
        </div>
      </section>
      <section id="how" className={s.wrap + " " + s.steps}>
        <h2>How it <em>works</em></h2>
        <div className={s.gallery}>
          {[
            ["Share your goal", "Add 1–6 clear photos and describe the moment you want to see."],
            ["Choose your story", "After checkout, pick one of three storyboards. Make up to three changes."],
            ["Watch it happen", "We’ll create your film with sound and email you a downloadable 1080p video."],
          ].map(([title, detail], index) => <article key={title}>
            <span>{index + 1}</span><h3>{title}</h3><p>{detail}</p>
          </article>)}
        </div>
      </section>
      <section id="pricing" className={s.pricing}>
        <h2>Pick a <em>length.</em></h2>
        <p>Three storyboards and up to three changes included.</p>
        <div className={s.tags}>
          {(Object.keys(lengths) as FilmTier[]).map(tier => {
            const item = lengths[tier];
            return <article key={tier} className={s.tag}>
              <span className={s.kicker}>{item.label}</span>
              <h3>{item.seconds} seconds</h3>
              <p>{item.detail}</p>
              <strong>${item.price}</strong>
              <Link className={s.action} href={startLink(audience, tier)}>Choose {item.seconds} seconds</Link>
            </article>;
          })}
        </div>
        <p className={s.other}>Prefer still photos? <Link href={photos}>See before and after</Link></p>
      </section>
    </main>
    <footer className={s.wrap + " " + s.foot}><Wordmark/><Link href="/for-that-guy">For That Guy</Link>
      <Link href="/for-that-girl">For That Girl</Link><Link href={photos}>Photos</Link>
    </footer>
  </div>;
}
