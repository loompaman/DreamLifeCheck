import type { Metadata } from "next";
import { metadata as orderMetadata } from "@/app/start/page";
import GoalOrder from "@/components/GoalOrder";

export const metadata: Metadata = {
  ...orderMetadata,
  title: "Make your film | For That Girl | DreamLifeCheck",
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <GoalOrder initialAudience="girl" preview={process.env.VIDEO_CHECKOUT_ENABLED !== "true"} />;
}
