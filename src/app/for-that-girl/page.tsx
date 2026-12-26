import type { Metadata } from "next";
import GoalPage from "@/components/GoalPage";

const title = "For That Girl | DreamLifeCheck";
const description = "Watch yourself get the keys to your first home or run your first marathon. Turn your photo and a personal goal into an AI video.";
const url = "https://dreamlifecheck.com/for-that-girl/";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images: ["https://dreamlifecheck.com/goals/keys.webp"] },
};

export default function Page() {
  return <GoalPage audience="girl" />;
}
