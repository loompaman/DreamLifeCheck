import type { Metadata } from "next";
import CollectionPage from "@/components/CollectionPage";

const title = "For That Guy — AI Luxury Photos | DreamLifeCheck";
const description = "See yourself in the life you’re building. Compare a selfie with eight AI photo ideas, from private jets to track days.";
const url = "https://dreamlifecheck.com/for-that-guy/photos";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images: ["https://dreamlifecheck.com/for-that-guy/jet2.webp"] },
};

export default function ForThatGuyPhotos() {
  return <CollectionPage audience="guy" />;
}
