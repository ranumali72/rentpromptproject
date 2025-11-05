import Head from "next/head";
import Script from "next/script";
interface Metadata {
  slug?: string;
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
}

interface PageHeadProps {
  metadata: Metadata;
}

const PageHead: React.FC<PageHeadProps> = ({ metadata }: PageHeadProps) => {
  return (
    <>
      <Head>
        <title>{metadata?.title ?? "Rentprompt"}</title>
        <meta name="keywords" content={metadata?.keywords ?? ""} />
        <meta name="description" content={metadata?.description ?? ""} />
        <meta name="yandex-verification" content="0e9611f8418c7183" />
        <meta
          name="google-translate-customization"
          content="a648e4b2b9009c0f-ca96432aba1106ac-gb7380bc44e8f6cea-10"
        />

        {/* <Script id="fb-pixel" strategy="afterInteractive">
          {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod ?
            n.callMethod.apply(n, arguments) : n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '1806439176967289');
          fbq('track', 'PageView');
        `}
        </Script>
        <noscript>
          <img height="1" width="1" style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1806439176967289&ev=PageView&noscript=1"
          />
        </noscript> */}


       <!-- Meta Pixel Code --> 
     <Script
        id="facebook-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod ?
              n.callMethod.apply(n,arguments) : n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1579238653222915');
            fbq('track', 'PageView');
          `,
        }}
      />

        <noscript><img height="1" width="1" style={{ display: "none" }}
          src="https://www.facebook.com/tr?id=1579238653222915&ev=PageView&noscript=1"
        /></noscript>
        <!-- End Meta Pixel Code -->


      </Head>
    </>
  );
};
export default PageHead;
