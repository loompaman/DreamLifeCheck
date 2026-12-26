import type { Metadata } from "next";
import CollectionPage from "@/components/CollectionPage";

const title = "For That Girl — AI Luxury Photos | DreamLifeCheck";
const description = "Put yourself on your vision board. Compare a selfie with eight AI photo ideas, from a yacht at dusk to dinner above the city.";
const url = "https://dreamlifecheck.com/for-that-girl/photos";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images: ["https://dreamlifecheck.com/for-that-girl/yacht.webp"] },
};

export default function ForThatGirlPhotos() {
  return <CollectionPage audience="girl" />;
}
