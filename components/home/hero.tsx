// Server Component — no client JS needed. All content is static links and text.
import { Button } from "@/components/ui/button"
import Link from 'next/link';
import { ArrowRight } from "lucide-react"

export default function Hero() {
  return <div className="relative max-w-3xl flex flex-col items-center mt-[50px] mx-auto max-md:px-3 max-md:mt-[42px]">
  {/* MAIN CONTENT (in front of coins) */}
  
  <div className="z-10 text-center">
    {/* Single, page-defining H1 (was a styled <p> — promoted for SEO so the
        homepage has exactly one keyword-relevant top heading in the server HTML). */}
    <h1 className="text-[10px] md:text-[70px] font-thin text-primary-foreground leading-[1.1] max-md:leading-[1.03]">
      <span className="text-white max-md:block max-md:text-[clamp(2.78rem,9.2vw,3.8rem)] max-md:leading-[1.02]">Turn AI From
        {/* <span className="text-secondary-foreground font-bold">Expense</span>  */}
        </span> <br className="hidden md:block" />
       <span className="max-md:block max-md:whitespace-nowrap max-md:text-[clamp(2.45rem,8vw,3.35rem)] max-md:leading-[1.02]"><span className="text-secondary-foreground font-bold">Expense to Income </span></span>
    </h1>
    {/* <p className="text-[50px] md:text-[80px]  font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Enable AI</span> to add $ in your earning
    </p> */}
    {/* <p className="text-[50px] md:text-[80px]  font-thin text-primary-foreground leading-[1.1]">
      <span className="text-secondary-foreground">Enable </span> Limitless AI. Limitless Earnings.
    </p> */}
    <div className="mt-6 mb-6">
      <p className="text-lg px-4 max-md:text-[16px] max-md:px-1 max-md:leading-[1.72] font-semibold max-w-lg mx-auto leading-[1.7] text-center">
       Access every AI model, create and sell globally. Collaborate on real projects, play games, win battles and earn. All in one place.
      </p>
    </div>
   <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
      
      <Link prefetch={true} href="/ai-games">
        <Button
            variant="outline" size="lg"
              className="transition-all duration-200 ease-in-out transform hover:-translate-y-1 max-md:w-full max-md:h-12 max-md:px-7 max-md:text-[15px]"
            >
              Join Free -no card needed
               <span className="absolute inset-x-0 w-3/4 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
            </Button>
      </Link> 
      <Link href="#personas">
        <Button
            variant="gradient"
            size="lg"
              className="inline-flex items-center text-center justify-center gap-2 transition-all duration-200 ease-in-out transform hover:-translate-y-1 max-md:w-full max-md:h-12 max-md:px-7 max-md:text-[15px]"
            >
              Find your path
              <ArrowRight className="h-4 w-4 flex-shrink-0" />
            </Button>
        </Link>
    </div>
  </div>  
</div>
}
