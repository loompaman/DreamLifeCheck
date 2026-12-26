import Link from "next/link";
import { type Audience, photoCollectionUrl, PRICE_BY_COUNT } from "@/lib/collections";
import CollectionGallery from "./CollectionGallery";
import gallery from "./CollectionPage.module.css";
import s from "./PhotoExamples.module.css";

export default function PhotoExamples({ audience }: { audience: Audience }) {
  return (
    <section id="photos" className={s.section} aria-labelledby="photos-heading">
      <div className={s.copy}>
        <h2 id="photos-heading">Your dream <em>in a photo.</em></h2>
        <p>
          {audience === "girl"
            ? "Picture yourself on a yacht at sunset or at dinner above the city. Choose a scene to see the before and after."
            : "Picture yourself boarding a private jet or standing beside your dream car. Choose a scene to see the before and after."}
        </p>
        <Link href={photoCollectionUrl(audience)} className={s.link}>
          Explore the photo collection
        </Link>
        <small>Photos from ${PRICE_BY_COUNT[1]}</small>
      </div>
      <div className={gallery.page + " " + s.viewer} data-collection={audience}>
        <CollectionGallery audience={audience} />
      </div>
    </section>
  );
}
