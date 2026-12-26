import Image from "next/image";
import Link from "next/link";
import { Sparkle } from "lucide-react";
import Logo from "./Logo";
import { PRICE_BY_COUNT, videoCollectionUrl } from "@/lib/collections";
import { lengths } from "@/lib/films";
import s from "./CollectionHome.module.css";

export default function CollectionHome() {
  return (
    <main className={s.home}>
      <div className={s.image} aria-hidden="true">
        <Image src="/goals/medal.webp" alt="" width={1672} height={941} unoptimized priority />
      </div>
      <header className={s.brand}>
        <Logo size={42} />
        <span>DreamLifeCheck</span>
      </header>
      <div className={s.content}>
        <div className={s.label}><Sparkle fill="currentColor" size={15} aria-hidden="true" />New Year’s resolutions</div>
        <h1>See yourself<br /><em>reach your goals.</em></h1>
        <p>From your first marathon to your first home, turn a selfie into a photo or short film of the moment you made it.</p>
        <nav className={s.choices} aria-label="Choose your collection">
          <Link className={s.guy} href={videoCollectionUrl("guy")}>For That Guy</Link>
          <Link className={s.girl} href={videoCollectionUrl("girl")}>For That Girl</Link>
        </nav>
        <small>Photos from ${PRICE_BY_COUNT[1]} <span>·</span> Films from ${lengths.clip.price}</small>
      </div>
    </main>
  );
}
