
import Image from "next/image";
import { Timeline } from "../ui/timeline";

const TimelineDemo = () => {
  const data = [
    {
      title: "August 2024",
      content: (
        <div>
          <p className="text-sm md:text-lg font-medium mb-8 ">
            In our first year, we successfully launched RentPrompts Marketplace
            received positive feedback from early users, and formed partnerships
            with key industry players.
          </p>
          <div className="grid gap-4">
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Launch.png`}
              alt="startup template"
              width={900}
              height={500}
              className="rounded-lg object-fit h-20 md:h-44 lg:h-60 w-full shadow-[0_0_24px_rgba(34,_42,_53,_0.06),_0_1px_1px_rgba(0,_0,_0,_0.05),_0_0_0_1px_rgba(34,_42,_53,_0.04),_0_0_4px_rgba(34,_42,_53,_0.08),_0_16px_68px_rgba(47,_48,_55,_0.05),_0_1px_0_rgba(255,_255,_255,_0.1)_inset]"
            />
          </div>
        </div>
      ),
    },
    {
      title: " Dec 2024",
      content: (
        <div>
          <p className="text-sm md:text-lg font-medium mb-8">
            We expanded into new markets, improved operational efficiency, and
            saw an increase in customer satisfaction and adoption.
          </p>
          <div className="grid gap-4">
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/newMarket.png`}
              alt="startup template"
              width={900}
              height={500}
              className="rounded-lg object-cover h-20 md:h-44 lg:h-60 w-full shadow-[0_0_24px_rgba(34,_42,_53,_0.06),_0_1px_1px_rgba(0,_0,_0,_0.05),_0_0_0_1px_rgba(34,_42,_53,_0.04),_0_0_4px_rgba(34,_42,_53,_0.08),_0_16px_68px_rgba(47,_48,_55,_0.05),_0_1px_0_rgba(255,_255,_255,_0.1)_inset]"
            />
          </div>
        </div>
      ),
    },
    {
      title: "jun 2025",
      content: (
        <div>
          <p className="text-xs md:text-lg font-medium mb-8">
            We are releasing our offerings based on customer feedback, Helped
            20+ enterprises to reduce cost and save time,
          </p>
          <ul className=" text-sm md:text-lg font-medium mb-8 list-disc pl-5 space-y-1">
            <li>Beta Users: 500+</li>
            <li><span className="font-bold">AI Apps Built</span>: 400+</li>
            <li><span className="font-bold">Generations</span>: 50,000+</li>
            <li><span className="font-bold">Community Members</span>: 5,000</li>
            <li><span className="font-bold">Time Saved</span>: 1,40,000+ hours</li>
          </ul>
          <div className="grid gap-4">
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Achievement.png`}
              alt="startup template"
              width={900}
              height={500}
              className="rounded-lg object-cover h-20 md:h-44 lg:h-60 w-full shadow-[0_0_24px_rgba(34,_42,_53,_0.06),_0_1px_1px_rgba(0,_0,_0,_0.05),_0_0_0_1px_rgba(34,_42,_53,_0.04),_0_0_4px_rgba(34,_42,_53,_0.08),_0_16px_68px_rgba(47,_48,_55,_0.05),_0_1px_0_rgba(255,_255,_255,_0.1)_inset]"
            />
          </div>
        </div>
      ),
    },
    {
      title: "Present",
      content: (
        <div>
          <p className="text-sm md:text-lg font-medium mb-8">
            We achieved profitability, expanded our product line, and
            strengthened our brand reputation through launch of Rentprompts.ai
            the no code AI editor.
          </p>

          <div className="grid gap-4">
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/ai%20studio.png`}
              alt="feature template"
              width={900}
              height={500}
              className="rounded-lg object-cover h-20 md:h-44 lg:h-60 w-full shadow-[0_0_24px_rgba(34,_42,_53,_0.06),_0_1px_1px_rgba(0,_0,_0,_0.05),_0_0_0_1px_rgba(34,_42,_53,_0.04),_0_0_4px_rgba(34,_42,_53,_0.08),_0_16px_68px_rgba(47,_48,_55,_0.05),_0_1px_0_rgba(255,_255,_255,_0.1)_inset]"
            />
          </div>
        </div>
      ),
    },
  ];
  return (
    <div className="w-full">
      <Timeline data={data} />
    </div>
  );
};
export default TimelineDemo;
