"use client";

import DesignerSvg from "../commmunity/characters/designer";
import DevSvg from "../commmunity/characters/developer";
import MarketerSvg from "../commmunity/characters/marketer";
import CardSwap, { Card } from "../main/cardSwap";

const Why = () => {
  return (
    <section className="pt-12 pb-20 mx-6 sm:pt-16 sm:pb-24 sm:mx-8 md:pt-20 md:pb-28 md:mx-16 lg:mx-32">
      <div style={{ height: '400px', position: 'relative' }}>
            <div className="flex flex-col">
            <h2 className="text-5xl font-semibold"> AI is incredibly powerful — but it’s still out of reach for most people.  </h2>
            {/* <h2 className="text-6xl font-semibold">it's fragmented, expensive, and hard to manage.</h2> */}
          <p className="text-secondary-foreground max-w-lg mt-4">You pay for 10 different tools, create at 10 different places, don't fully utilize any of them — and your best work still earns you nothing. It's fragmented, expensive, and hard to manage.</p>
          </div>
        {/*<CardSwap
          cardDistance={200}
          verticalDistance={70}
          delay={4000}
          pauseOnHover={false}
        >        
        <Card>
                      <h3>Designers</h3>
                      <DesignerSvg className="h-80 mt-4"/>
                    </Card>
                    <Card>
                      <h3>Developers</h3>
                      <DevSvg className="h-80 ml-8 mt-4"/>
                    </Card>
                    <Card>
                      <h3>Creators</h3>
                      <MarketerSvg className="h-80 mt-4" />
                    </Card>
          </CardSwap>*/}
          </div> 
    </section>
  );
};

export default Why;
