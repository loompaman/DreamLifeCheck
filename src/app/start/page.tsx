import type { Metadata } from "next";
import GoalOrder from "@/components/GoalOrder";

export const metadata: Metadata = {
  title: "Make your film | DreamLifeCheck",
  description: "Share your goal, add a selfie and choose your film length.",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <GoalOrder preview={process.env.VIDEO_CHECKOUT_ENABLED !== "true"} />;
}
