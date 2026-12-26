"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Expand, Sparkles, X } from "lucide-react";
import { type Audience, type SceneId, SCENARIOS, exampleImage, uploadUrl } from "@/lib/collections";
import s from "./CollectionPage.module.css";

const sceneOrder: Record<Audience, SceneId[]> = {
  girl: ["yacht", "restaurant", "jet2", "monaco", "jet", "ferrari", "racetrack", "club"],
  guy: ["jet2", "ferrari", "yacht", "racetrack", "jet", "monaco", "restaurant", "club"],
};

export default function CollectionGallery({ audience }: { audience: Audience }) {
  const [active, setActive] = useState(sceneOrder[audience][0]);
  const dialog = useRef<HTMLDialogElement>(null);
  const person = audience === "girl" ? "woman" : "man";
  const selfie = audience === "girl" ? "/for-that-girl/before.webp" : "/demo-person.jpg";
  const scene = SCENARIOS.find((item) => item.id === active)!;
  const result = exampleImage(audience, active);
  const resultAlt = `The same ${person} in the ${scene.label} AI scene`;

  return (
    <section className={s.gallery} aria-label="Before and after" id="demo">
      <div className={s.comparison}>
        <div className={s.photo}>
          <Image unoptimized fill loading="eager" src={selfie} alt={`Everyday car selfie of a ${person}`} />
          <span className={s.tag}>Before</span>
          <span className={s.caption}>Car selfie</span>
        </div>
        <Sparkles className={s.spark} size={36} aria-hidden />
        <button type="button" className={s.photo} onClick={() => dialog.current?.showModal()}
          aria-label={`Enlarge ${scene.label} photo`} aria-haspopup="dialog">
          <Image unoptimized fill loading="eager" src={result} alt={resultAlt} />
          <span className={s.tag}>After</span>
          <Expand className={s.expand} size={20} aria-hidden />
          <span className={s.caption} aria-live="polite">{scene.label}</span>
        </button>
      </div>
      <div className={s.galleryTitle}>
        <h2>One selfie. <em>Eight scenes.</em></h2>
        <Link href={uploadUrl(audience, active)}>Use this scene</Link>
      </div>
      <div className={s.thumbs} role="group" aria-label="Preview a scene">
        {sceneOrder[audience].map((id) => {
          const label = SCENARIOS.find((item) => item.id === id)!.label;
          return (
            <button type="button" key={id} title={label} aria-label={label} aria-pressed={id === active}
              onClick={() => setActive(id)}>
              <Image unoptimized fill src={exampleImage(audience, id)} alt="" />
            </button>
          );
        })}
      </div>
      <p className={s.note}>
        {audience === "girl" ? "AI-generated selfie and scenes" : "AI-generated scenes"} · Results vary
      </p>
      <dialog ref={dialog} className={s.dialog} aria-label={scene.label}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <Image unoptimized src={result} alt={resultAlt} width={810} height={1080} />
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close preview"><X size={22} /></button>
      </dialog>
    </section>
  );
}
