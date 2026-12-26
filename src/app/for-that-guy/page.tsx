import type { Metadata } from "next";
import GoalPage from "@/components/GoalPage";

const title = "For That Guy | DreamLifeCheck";
const description = "From crossing your first finish line to opening a business, see yourself reach your goals in a personalized AI video.";
const url = "https://dreamlifecheck.com/for-that-guy/";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images: ["https://dreamlifecheck.com/goals/guy-finish.webp"] },
};

export default function Page() {
  return <GoalPage audience="guy" />;
}
