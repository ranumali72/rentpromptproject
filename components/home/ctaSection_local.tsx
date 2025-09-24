// "use client"

// import React from 'react'
// import { Heading, Subheading } from '../ui/typography';
// import { Button } from '../ui/button';
// import Link from 'next/link';
// import CoinBackground from './CoinBackground';

// const CTASection = () => {
//   return (
//     <div className=''>
//         <div className='flex flex-col justify-center items-center gap-y-5 border-2 relative'>
//             {/* <CoinBackground/> */}
//                             <Heading
//                               level={1}
//                               variant="default"
//                               className="text-3xl md:text-4xl"
//                             >
//                               Ready to Start Your <span className='text-secondary-foreground'>AI Journey</span>? 
//                             </Heading>
//                             <Subheading variant="muted" size='large' className="max-w-3xl text-lg text-center">
//                               Join our community of creators and innovators. Start building,
//                               sharing, and monetizing your AI assets, Apps and Workflows
//                               today.
//                             </Subheading>
//                             <Link href="https://discord.gg/kPkYbzMvN3" target="_blank">
//                                               <Button variant="outline" size="lg" className="h-11 px-8 bg-muted text-muted-foreground border-2 border-border">
//                                                 Get Started Now
//                                               </Button>
//                                             </Link>
//         </div>
//     </div>
//   )
// }

// export default CTASection;


// "use client"

// import React from "react";
// import { Heading, Subheading } from "../ui/typography";
// import { Button } from "../ui/button";
// import Link from "next/link";
// import CoinBackground from "./CoinBackground";

// const CTASection = () => {
//   return (
//     <div className="relative">
//       {/* Background Coins */}
    //   <CoinBackground
    //     coins={[
    //       {
    //         size: 200,
    //         position: { top: "120px", left: "100px" },
    //         rotation: "-rotate-45",
    //         delay: 0,
    //         duration: 8,
    //         amplitude: 18,
    //       },
    //       {
    //         size: 180,
    //         position: { top: "-80px", right: "120px" },
    //         rotation: "rotate-[230deg]",
    //         delay: 2,
    //         duration: 10,
    //         amplitude: 22,
    //       },
    //     ]}
    //     opacity={0.8}
    //   />

//       {/* Main Content */}
//       <div className="flex flex-col justify-center items-center gap-y-5 relative px-4 py-16 text-center">
//         <Heading
//           level={1}
//           variant="default"
//           className="text-3xl md:text-4xl"
//         >
//           Ready to Start Your{" "}
//           <span className="text-secondary-foreground">AI Journey</span>?
//         </Heading>

//         <Subheading
//           variant="muted"
//           size="large"
//           className="max-w-3xl text-lg"
//         >
//           Join our community of creators and innovators. Start building,
//           sharing, and monetizing your AI assets, Apps and Workflows
//           today.
//         </Subheading>

//         <Link href="https://discord.gg/kPkYbzMvN3" target="_blank">
//           <Button
//             variant="outline"
//             size="lg"
//             className="h-11 px-8 bg-muted text-muted-foreground border-2 border-border"
//           >
//             Get Started Now
//           </Button>
//         </Link>
//       </div>
//     </div>
//   );
// };

// export default CTASection;




"use client"

import React from "react";
import { Heading, Subheading } from "../ui/typography";
import { Button } from "../ui/button";
import Link from "next/link";
import CoinBackground from "./CoinBackground";

const CTASection = () => {
  return (
    <div className="relative">
      {/* Background Coins */}
      <CoinBackground
        coins={[
          {
            size: 200,
            position: { top: "120px", left: "100px" },
            rotation: "-rotate-45",
            delay: 0,
            duration: 8,
            amplitude: 18,
          },
          {
            size: 180,
            position: { top: "-40px", right: "120px" },
            rotation: "rotate-[230deg]",
            delay: 2,
            duration: 10,
            amplitude: 15,
          },
        ]}
        opacity={0.8}
      />

      {/* Main Content */}
      <div className="flex flex-col justify-center items-center gap-y-6 relative px-4 py-20 text-center">
        <Heading
          level={1}
          variant="default"
          className="text-4xl sm:text-5xl md:text-6xl font-semibold leading-tight"
        >
          Ready to Start Your{" "}
          <span className="text-secondary-foreground">AI Journey</span>?
        </Heading>

        <Subheading
          variant="muted"
          size="large"
          className="max-w-2xl text-base sm:text-lg md:text-xl text-muted-foreground"
        >
          Join our community of creators and innovators. Start building, sharing,
          and monetizing your AI assets, apps, and workflows today.
        </Subheading>

        <Link href="https://discord.gg/kPkYbzMvN3" target="_blank">
          <Button
            variant="secondaryContrast"
            size="lg"
            className="h-12 px-10 text-base md:text-lg font-extralight"
          >
            Get Started Now
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default CTASection;
