import type { Metadata } from "next";
import GoalPage from "@/components/GoalPage";

const title = "See yourself reach your goals | DreamLifeCheck";
const description = "Turn your selfie and New Year’s resolution into a personalized AI film. Pick your storyboard and watch yourself achieve your goal.";
const url = "https://dreamlifecheck.com/";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images: ["https://dreamlifecheck.com/goals/girl-finish.webp"] },
};

export default function Page() {
  return <GoalPage audience="all" />;
}
