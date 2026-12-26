import type { Metadata } from "next";
import CollectionHome from "@/components/CollectionHome";

const title = "See yourself reach your goals | DreamLifeCheck";
const description = "Turn your selfie and New Year’s resolution into personalized photos and short films. Explore For That Guy or For That Girl.";
const url = "https://dreamlifecheck.com/";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images: ["https://dreamlifecheck.com/goals/medal.webp"] },
};

export default function Page() {
  return <CollectionHome />;
}
