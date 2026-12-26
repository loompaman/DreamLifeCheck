"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Camera, Check, ImagePlus, LockKeyhole, X } from "lucide-react";
import { before, lengths, type FilmAudience, type FilmTier } from "@/lib/films";
import { storyboards } from "@/lib/storyboards";
import { Sample, Wordmark } from "./GoalPage";
import brand from "./GoalPage.module.css";
import s from "./GoalOrder.module.css";

type Stage = "loading" | "order" | "boards" | "done" | "failed";
type Photo = { file: File; url: string };
const suggestions = ["Run my first marathon", "Buy my first home", "Open my own café"];

async function request(path: string, init?: RequestInit) {
  const result = await fetch("/api/films/" + path, { ...init, cache: "no-store" });
  const data = await result.json().catch(() => null);
  if (!result.ok || !data) throw new Error(data?.error || "That didn’t go through. Please try again.");
  return data;
}

function message(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export default function GoalOrder({ preview, initialAudience = "all" }: {
  preview: boolean;
  initialAudience?: FilmAudience;
}) {
  const [stage, setStage] = useState<Stage>("loading");
  const [session, setSession] = useState("");
  const [audience, setAudience] = useState<FilmAudience>(initialAudience);
  const [tier, setTier] = useState<FilmTier>("clip");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [goal, setGoal] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [choice, setChoice] = useState(0);
  const [draft, setDraft] = useState<string[] | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const urls = useRef(new Set<string>());
  const price = lengths[tier].price;
  const seconds = lengths[tier].seconds;
  const boards = storyboards(goal.trim(), tier);
  const selected = boards[choice];
  const shots = draft ?? selected.shots;
  const changes = shots.flatMap((shot, i) => shot.trim() === selected.shots[i] ? [] : [String(i+1) + ". " + shot.trim()]);
  const home = audience === "all" ? "/" : "/for-that-" + audience;

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    // Keep a Stripe return usable on refresh without leaving it in the address bar.
    const id = params.get("session_id") || (params.has("review") && history.state?.filmSession);
    if (!preview && params.has("session_id") && id) {
      history.replaceState({ ...history.state, filmSession: id }, "", location.pathname + "?review=1");
    }
    const a = params.get("audience");
    const active = new AbortController();
    const cache = urls.current;
    async function init() {
      if (id && !preview) {
        try {
          const order = await request("order", { headers: { "X-Checkout-Session": id }, signal: active.signal });
          if (active.signal.aborted) return;
          setSession(id);
          setGoal(order.goal);
          setTier(order.tier);
          setAudience(order.audience);
          setStage(order.submitted ? "done" : "boards");
        } catch (e) {
          if (!active.signal.aborted) { setError(message(e)); setStage("failed"); }
        }
      } else {
        setTier(params.get("tier") === "movie" ? "movie" : "clip");
        // Only legacy /start links can choose an audience via the query string.
        setAudience(initialAudience === "all" && (a === "girl" || a === "guy") ? a : initialAudience);
        setStage("order");
      }
    }
    void init();
    return () => { active.abort(); cache.forEach(url => URL.revokeObjectURL(url)); cache.clear(); };
  }, [preview, initialAudience]);

  function go(next: Stage) {
    setStage(next);
    setError("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function add(files: File[]) {
    const all = [...photos.map(p => p.file), ...files];
    if (all.length > 6) return setError("Choose up to 6 photos.");
    if (all.some(f => !["image/jpeg","image/png","image/webp"].includes(f.type) || !f.size))
      return setError("Use a JPG, PNG or WebP photo.");
    if (all.reduce((total, f) => total + f.size, 0) > 10 * 1024 * 1024)
      return setError("Keep the total size of your photos under 10 MB.");
    setPhotos([...photos, ...files.map(file => {
      const url = URL.createObjectURL(file);
      urls.current.add(url);
      return { file, url };
    })]);
    setError("");
  }

  async function sample() {
    try {
      const r = await fetch(before[audience === "guy" ? "guy" : "girl"]);
      if (!r.ok) throw new Error("Please choose a photo from your device.");
      const blob = await r.blob();
      add([new File([blob], "sample", { type: blob.type })]);
      if (!goal.trim()) setGoal(suggestions[audience === "girl" ? 1 : 0]);
    } catch (e) { setError(message(e)); }
  }

  function remove(photo: Photo) {
    URL.revokeObjectURL(photo.url);
    urls.current.delete(photo.url);
    setPhotos(photos.filter(p => p !== photo));
    setError("");
  }

  async function checkout(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!photos.length) return setError("Add at least one clear photo to start.");
    if (!goal.trim()) return setError("Tell us the goal you want to see.");
    if (preview) { setChoice(0); setDraft(null); go("boards"); return; }
    setBusy(true);
    setError("");
    const body = new FormData();
    photos.forEach(photo => body.append("photos", photo.file));
    body.set("goal", goal.trim());
    body.set("tier", tier);
    body.set("audience", audience);
    try {
      const data = await request("checkout", { method:"POST", body });
      location.assign(data.url);
    } catch (e) { setError(message(e)); setBusy(false); }
  }

  async function submit() {
    if (busy) return;
    if (shots.some(shot => !shot.trim())) return setError("Please fill in all three scenes.");
    if (preview) { go("done"); return; }
    setBusy(true);
    setError("");
    try {
      const result = await request("order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: session, storyboard: [selected.title, ...shots.map(shot => shot.trim())].join("\n"), changes,
        }),
      });
      if (result.submitted) {
        setSession("");
        history.replaceState({ ...history.state, filmSession: undefined }, "", location.pathname);
        go("done");
      }
    } catch (e) { setError(message(e)); }
    finally { setBusy(false); }
  }

  return <div className={brand.page} data-collection={audience}>
    <header className={s.header}><Link href={home} aria-label="Back to video examples"><ArrowLeft size={22} /></Link><Wordmark /></header>
    <main className={s.main}>
      {preview && <p className={s.notice}>Preview only. Photos stay on this device. No payment or order is sent.</p>}
      {stage === "loading" && <p role="status">Getting your film ready…</p>}
      {stage === "failed" && <><h1>We couldn’t open your order.</h1><p role="alert">{error}</p>
        <button type="button" className={brand.action} onClick={() => location.reload()}>Try again</button></>}
      {stage === "order" && <form onSubmit={checkout}>
        <h1>See your goal on film.</h1>
        <p>Start with a photo. From $24.</p>
        <section className={s.panel}>
          <h2>1. Add your photos</h2>
          <p>Choose 1–6 photos of yourself with your face clearly visible.</p>
          <input ref={picker} type="file" multiple hidden accept="image/jpeg,image/png,image/webp" aria-label="Choose photos"
            onChange={e => { add(Array.from(e.target.files || [])); e.target.value = ""; }} />
          <input ref={camera} type="file" hidden capture="user" accept="image/jpeg,image/png,image/webp" aria-label="Take a selfie"
            onChange={e => { add(Array.from(e.target.files || [])); e.target.value = ""; }} />
          <div className={s.drop} data-active={drag} onDragOver={e => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); add(Array.from(e.dataTransfer.files)); }}>
            {!!photos.length && <div className={s.photos}>{photos.map((p,i) => <div key={p.url}>
              <Image unoptimized src={p.url} width={92} height={92} alt={"Photo " + (i+1)} />
              <button type="button" aria-label={"Remove photo " + (i+1)} onClick={() => remove(p)}><X size={15} /></button>
            </div>)}</div>}
            {photos.length < 6 && <div className={s.choose}>
              <button type="button" onClick={() => picker.current?.click()}><ImagePlus size={19}/>Choose photos</button>
              <button type="button" onClick={() => camera.current?.click()}><Camera size={19}/>Take a selfie</button>
            </div>}
            <small>Or drop files here · JPG, PNG or WebP · 10 MB total</small>
            {preview && !photos.length && <button className={s.textButton} type="button" onClick={sample}>Try a sample selfie</button>}
          </div>
          {error && <p className={s.error} role="alert">{error}</p>}
          <details className={s.details}><summary>What will it look like?</summary>
            <div><Sample film={audience === "guy" ? "guy-finish" : audience === "girl" ? "keys" : "girl-finish"} /></div>
          </details>
        </section>
        <section className={s.panel}>
          <h2><label htmlFor="goal">2. What’s your dream?</label></h2>
          <p>Describe your New Year’s resolution or the moment you want to remember.</p>
          <textarea id="goal" value={goal} onChange={e => { setGoal(e.target.value); setError(""); }}
            maxLength={500} required rows={3} placeholder="I’m crossing the finish line at my first marathon in New York. My sister is cheering me on." />
          <div className={s.chips}>{suggestions.map(text => <button type="button" key={text} onClick={() => {setGoal(text);setError("");}}>{text}</button>)}</div>
        </section>
        <section className={s.panel}>
          <h2>3. Pick a length</h2>
          <div className={s.options}>
            {(Object.keys(lengths) as FilmTier[]).map(id => <button type="button" key={id}
              aria-pressed={tier === id} onClick={() => setTier(id)}>
              <span>{lengths[id].seconds} seconds</span><strong>${lengths[id].price}</strong>
              <small>{lengths[id].detail}</small>
            </button>)}
          </div>
          <h3>After you pay</h3>
          <ul>{["See three storyboards for your goal.", "Choose one and make up to three changes.", "Get your 1080p film with sound by email."].map(step =>
            <li key={step}><Check size={18}/>{step}</li>)}</ul>
          {error && <p className={s.error}>{error}</p>}
          <button type="submit" className={brand.action + " " + s.submit} disabled={busy}>
            {busy ? "Opening checkout…" : (preview ? "Preview" : "See") + " my 3 storyboards · $" + price}
          </button>
          <small className={s.secure}><LockKeyhole size={14} />{preview ? "Preview only · No charge" : "Secure checkout by Stripe · Pay once"}</small>
        </section>
      </form>}
      {stage === "boards" && <>
        <h1>Pick your storyboard.</h1>
        <p>{seconds} seconds · {goal}</p>
        <div className={s.boards}>
          {boards.map((board, index) => <button key={board.title} type="button" aria-pressed={index===choice}
            onClick={() => {if(index !== choice){setChoice(index);setDraft(null);setError("");}}}>
            <strong>{board.title}</strong>
            <span>{board.shots.join(" ")}</span>
          </button>)}
        </div>
        <section className={s.panel}>
          <h2>Make it yours.</h2>
          <p>Edit up to three scenes before approval. {changes.length} of 3 changed.</p>
          {shots.map((shot, i) => <label key={i} className={s.shot}>Scene {i+1}
            <textarea rows={2} maxLength={297} value={shot}
              onChange={e => { setDraft(shots.map((v,j)=> j===i ? e.target.value : v)); setError(""); }}/>
          </label>)}
          {error && <p className={s.error} role="alert">{error}</p>}
          <button className={brand.action+" "+s.submit} type="button" disabled={busy} onClick={submit}>
            {preview ? "Preview approval" : "Approve my film"}
          </button>
          {preview && <button className={s.textButton} type="button" onClick={() => go("order")}>Back to photos and goal</button>}
        </section>
      </>}
      {stage === "done" && <section className={s.done}>
        <h1>{preview ? "Your film plan" : "Storyboard approved."}</h1>
        <p>{preview ? "This is the plan the filmmaker would receive." : "We’ll send your finished film to the email address you used at checkout."}</p>
        <div className={s.panel}><h2>{seconds} seconds · {goal}</h2>
          {preview && <><h3>{selected.title}</h3>{shots.map((shot,i) => <p key={i}>{i+1}. {shot}</p>)}</>}
        </div>
        {preview && <button type="button" className={s.textButton} onClick={() => go("boards")}>Edit the storyboard</button>}
        <Link className={brand.action} href={home}>Back to DreamLifeCheck</Link>
      </section>}
    </main>
  </div>;
}
