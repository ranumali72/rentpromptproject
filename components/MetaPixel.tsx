"use client";

import Script from "next/script";

interface MetaPixelProps {
  email?: string | null;
}

// Single source of truth for the Pixel id. MUST equal the backend's
// META_PIXEL_ID env (used by server-side CAPI) or Pixel↔CAPI dedup breaks.
// Falls back to the historical hardcoded id so nothing breaks if the env is unset.
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "1579238653222915";

// Internal QA exclusion is decided in app/layout.tsx (server-side) so staff
// addresses never reach the client bundle — this component just doesn't render.
export default function MetaPixel({ email }: MetaPixelProps) {
  const advancedMatching = email ? JSON.stringify({ em: email }) : "{}";

  return (
    <>
      <Script id="facebook-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${PIXEL_ID}', ${advancedMatching});
          fbq('track', 'PageView');
        `}
      </Script>
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`}
          alt="facebook pixel"
        />
      </noscript>
    </>
  );
}
