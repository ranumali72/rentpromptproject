'use client'

import { useEffect } from 'react'
import Script from 'next/script'
import { useConsentStore } from '@/lib/consent/store'

const GA4_ID = 'G-HZRRNVRFNF'
const GTM_ID = 'GTM-NSDT23HR'
const CLARITY_ID = 'wekbpk0mzc'

/**
 * Renders GA4 / GTM / Microsoft Clarity ONLY once the visitor has granted
 * the relevant consent category. Mounted in app/layout.tsx inside the
 * existing `SERVER_ENV === "prod"` gate (unchanged) — this component's own
 * gate is purely about consent, not environment — and dynamically imported
 * with `{ ssr: false }` at the call site, mirroring the PostHogProvider
 * precedent already used there.
 *
 * GTM's own internal tag configuration is opaque to this codebase (it could
 * hold analytics tags, ads tags, or both), so its container script loads on
 * analytics OR marketing consent. Google Consent Mode v2 — the "default:
 * denied" call in app/layout.tsx's <head> plus the "update" call in
 * lib/consent/consentMode.ts — is the defense-in-depth layer for whatever
 * GTM's container actually contains.
 */
export default function ConsentGatedScripts() {
  const hydrated = useConsentStore((s) => s.hydrated)
  const analytics = useConsentStore((s) => s.categories.analytics)
  const marketing = useConsentStore((s) => s.categories.marketing)
  const hydrate = useConsentStore((s) => s.hydrate)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  // Nothing renders until the real consent state is known — avoids a flash
  // of trackers for a returning visitor who already rejected them.
  if (!hydrated) return null

  const loadGtm = analytics || marketing

  return (
    <>
      {analytics && (
        <>
          {/* Google Analytics (GA4) */}
          <Script strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`} />
          <Script id="ga4-gtag-config" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA4_ID}');
            `}
          </Script>

          {/* Microsoft Clarity */}
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "${CLARITY_ID}");
            `}
          </Script>
        </>
      )}

      {loadGtm && (
        <Script id="gtm-script" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${GTM_ID}');
          `}
        </Script>
      )}
    </>
  )
}
