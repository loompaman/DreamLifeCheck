"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";

export default function Analytics() {
  // A return from Stripe can have a private session identifier in the URL.
  if (usePathname().endsWith("/start")) return null;
  return (
    <>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-23B2G0CQKQ"
        strategy="afterInteractive"
      />
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-23B2G0CQKQ');
        `}
      </Script>
    </>
  );
}
