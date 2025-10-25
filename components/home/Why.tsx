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
            <h2 className="text-6xl font-semibold">All your AI needs</h2>
            <h2 className="text-6xl font-semibold">In One Platform</h2>
          <p className="text-muted-foreground max-w-80">Whether you have a groundbreaking idea or a challenging project in mind, Rentprompts is here to make it a reality.</p>
          </div>
        <CardSwap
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
          </CardSwap>
          </div>
    </section>
  );
};

export default Why;
