import Link from "next/link";
import Image from "next/image";
import { Camera, Images, Mail, Plus } from "lucide-react";
import { type Audience, type SceneId, PRICE_BY_COUNT, exampleImage, photoCollectionUrl, videoCollectionUrl, uploadUrl } from "@/lib/collections";
import CollectionGallery from "./CollectionGallery";
import Logo from "./Logo";
import s from "./CollectionPage.module.css";

const features: Record<Audience, { id: SceneId; name: string; caption: string }[]> = {
  girl: [
    { id: "restaurant", name: "Table for two", caption: "Candlelight, a rooftop terrace and the whole city at your feet." },
    { id: "monaco", name: "An afternoon in Monaco", caption: "Step out in Casino Square under the palms of Monte Carlo." },
    { id: "jet2", name: "Golden hour departure", caption: "Catch the last light of the day on the steps of your private jet." },
  ],
  guy: [
    { id: "ferrari", name: "The dream drive", caption: "Put yourself next to the car you keep saving to your camera roll." },
    { id: "racetrack", name: "A day at the circuit", caption: "See the track from the other side of the pit wall." },
    { id: "yacht", name: "After hours at sea", caption: "Take in the lights of the marina from the deck of a superyacht." },
  ],
};

const steps = [
  { Icon: Camera, name: "Upload one selfie", text: "Choose a clear, well-lit photo of your face. JPG, PNG and WEBP files up to 10 MB work." },
  { Icon: Images, name: "Pick your scenes", text: "Choose one, four or all eight settings. You can mix and match any of the scenes you see here." },
  { Icon: Mail, name: "Check your inbox", text: "We’ll email your high-resolution AI photos within 24 hours of payment, with no watermarks." },
];

export default function CollectionPage({ audience }: { audience: Audience }) {
  const girl = audience === "girl";
  const upload = uploadUrl(audience);
  return (
    <div className={s.page} data-collection={audience}>
      <div className={s.wrap}>
        <header className={s.header}>
          <Link href="/" aria-label="DreamLifeCheck home"><Logo size={36} /></Link>
          <nav aria-label="Choose your photo collection" className={s.switcher}>
            <Link href={photoCollectionUrl("guy")} aria-current={!girl ? "page" : undefined}>For That Guy</Link>
            <Link href={photoCollectionUrl("girl")} aria-current={girl ? "page" : undefined}>For That Girl</Link>
          </nav>
          <Link className={s.headerLink} href={upload}>Upload your photo</Link>
        </header>
        <nav className={s.formatNav} aria-label="Choose a format">
          <Link href={videoCollectionUrl(audience)}>Dream videos</Link>
          <Link href={photoCollectionUrl(audience)} aria-current="page">Luxury photos</Link>
        </nav>
        <main>
          <div className={s.hero}>
            <div className={s.intro}>
              <p className={s.kicker}>For That {girl ? "Girl" : "Guy"} · AI luxury photos</p>
              <h1>{girl ? <>Be the girl on <em>your vision board.</em></> : <>That life you want? <em>Step into it.</em></>}</h1>
              <p className={s.lead}>
                {girl
                  ? "Turn one selfie into photos of you on a yacht at dusk, at dinner above the city or boarding a private jet."
                  : "The jet. The dream car. The freedom. Turn one selfie into photos of the life you’re working toward."}
              </p>
              <div className={s.actions}>
                <Link className={s.cta} href={upload}>Create My Dream Life</Link>
                <a className={s.link} href="#how-it-works">How it works</a>
              </div>
              <p className={s.note}>From ${PRICE_BY_COUNT[1]} · One-time payment · Delivery within 24 hours</p>
            </div>
            <CollectionGallery audience={audience} />
          </div>
          <section className={s.section} aria-labelledby="features-title">
            <p className={s.kicker}>Featured scenes</p>
            <h2 id="features-title">{girl ? <>Your next <em>camera roll.</em></> : <>Ambition looks <em>good on you.</em></>}</h2>
            <div className={s.grid}>
              {features[audience].map(({ id, name, caption }) => (
                <article key={id} className={s.feature}>
                  <Image unoptimized width={720} height={960} src={exampleImage(audience, id)} alt={`AI example · ${name}`} />
                  <h3>{name}</h3>
                  <p>{caption}</p>
                  <Link className={s.link} href={uploadUrl(audience, id)} aria-label={`Choose ${name}`}>Choose this scene</Link>
                </article>
              ))}
            </div>
          </section>
          <section id="how-it-works" className={s.section} aria-labelledby="how-title">
            <p className={s.kicker}>How it works</p>
            <h2 id="how-title">Your selfie. <em>Reimagined.</em></h2>
            <div className={s.grid}>
              {steps.map(({ Icon, name, text }) => (
                <div key={name} className={s.step}>
                  <Icon aria-hidden strokeWidth={1.4} size={28} />
                  <h3>{name}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </section>
          <section className={s.closing} aria-labelledby="prices-title">
            <div>
              <p className={s.kicker}>Photo packages</p>
              <h2 id="prices-title">{girl ? <>Put yourself on <em>your vision board.</em></> : <>Give your ambition <em>a picture.</em></>}</h2>
              <Link href={upload} className={s.cta}>Upload My Photo</Link>
            </div>
            <div>
              <dl className={s.prices}>
                {Object.entries(PRICE_BY_COUNT).map(([count, price]) => (
                  <div key={count}><dt>{count} {count === "1" ? "photo" : "photos"}</dt><dd>${price}</dd></div>
                ))}
              </dl>
              <details className={s.faq}>
                <summary>Will my photos look exactly like these?<Plus size={19} aria-hidden /></summary>
                <p>These are illustrative AI examples. Your face, clothing, pose and background will vary with your photo and the scenes you choose.</p>
              </details>
              <details className={s.faq}>
                <summary>Can I choose scenes from either collection?<Plus size={19} aria-hidden /></summary>
                <p>Yes. Both collections include all eight settings, and you can change your selections before checkout.</p>
              </details>
            </div>
          </section>
        </main>
        <footer className={s.footer}>
          <Link href="/">DreamLifeCheck</Link>
          <nav className={s.footerLinks} aria-label="Explore DreamLifeCheck">
            <Link href="/photos">All photo collections</Link>
            <Link href={photoCollectionUrl(girl ? "guy" : "girl")}>For That {girl ? "Guy" : "Girl"} photos</Link>
            <Link href={videoCollectionUrl(audience)}>For That {girl ? "Girl" : "Guy"} videos</Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
