import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import TransformDemo from "@/components/TransformDemo";
import HowItWorks from "@/components/HowItWorks";
import Testimonials from "@/components/Testimonials";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";

const title = "AI Luxury Photos | DreamLifeCheck";
const description = "Turn your selfie into AI luxury lifestyle photos. Explore private jets, supercars, yachts and more, then choose your scenes.";
const url = "https://dreamlifecheck.com/photos";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images: ["https://dreamlifecheck.com/demo-jet-dubai.png"] },
};

export default function PhotosPage() {
  return (
    <main className="bg-[#03030a] min-h-screen">
      <Navbar />
      <Hero />
      <TransformDemo />
      <HowItWorks />
      <Testimonials />
      <CTASection />
      <Footer />
    </main>
  );
}
