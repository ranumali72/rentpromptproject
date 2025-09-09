"use client";

import Image from "next/image";
import { Icons } from "../Icons";
import MaxWidthWrapper from "../MaxWidthWrapper";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import {
  AlignEndHorizontal,
  Bot,
  Code2,
  Database,
  Grid,
  Library,
  Sparkles,
  Store,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import PortalSvg from "./portalSvg";
import { BounceCard, CardTitle } from "./BounceCard";
import { Heading, Subheading } from "../ui/typography";
import GlareHover from "../ui/GlareHover";
import { InfoWidget } from "./InfoWidget";
import CTASection from "./ctaSection";

const WhoWeAre = () => {
  return (
    <>
      <MaxWidthWrapper className="px-0 md:px-4 rounded md:rounded-lg">
        <div className="relative pt-12">
          <div
            className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80"
            aria-hidden="true"
          >
            <div
              className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
            />
          </div>
          <section className="relative md:px-4 py-20 md:py-24">
            <div className="mx-auto max-w-6xl">
              <div className="grid gap-12 md:grid-cols-2 md:gap-16">
                <div className="flex flex-col justify-center">
                  <Heading level={2} variant="gradient" className="mb-6">
                    The Ultimate AI
                    <span className="bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent">
                      {" "}
                      Marketplace & Studio
                    </span>
                  </Heading>
                  <Subheading
                    variant="muted"
                    className="mb-8 text-lg md:text-xl"
                  >
                    Discover, create, and monetize AI assets. From prompts to
                    full applications, rentprompts is your one-stop platform for
                    generative AI innovation.
                  </Subheading>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link prefetch={true} href="/marketplace">
                      <Button
                        variant="default"
                        size="lg"
                        className="w-full sm:w-auto text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-3"
                      >
                        Explore Marketplace
                      </Button>
                    </Link>
                    <Link href="https://rentprompts.ai/">
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full sm:w-auto text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-3 bg-muted text-muted-foreground border-2 border-border"
                      >
                        Launch AI Studio
                      </Button>
                    </Link>
                  </div>
                </div>
                <div className="relative flex flex-col items-center justify-center aspect-square md:aspect-auto">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative h-64 w-64 md:h-96 md:w-96">
                      <div className="absolute inset-0 animate-pulse rounded-full bg-primary/20 blur-3xl" />
                      <div className="absolute inset-0 animate-pulse rounded-full bg-accent/20 blur-3xl animation-delay-1000" />
                    </div>
                  </div>
                  <PortalSvg className="w-3/4 h-3/4" />
                </div>
              </div>
            </div>
          </section>
          <div
            className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]"
            aria-hidden="true"
          >
            <div
              className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"
              style={{
                clipPath:
                  "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
              }}
            />
          </div>
        </div>

        {/* Feature section */}

        {/* Testimonial section */}
        {/* <div className="my-12 sm:max-w-7xl">
          <div className="relative overflow-hidden px-4 shadow-xl sm:rounded-3xl md:px-10  lg:px-20">
            <div className="absolute -z-10 inset-0 bg-card/20 mix-blend-multiply" />
            <div
              className="absolute -left-80 -top-56 transform-gpu blur-3xl -z-10"
              aria-hidden="true"
            >
              <div
                className="aspect-[1097/845] w-[68.5625rem] bg-gradient-to-r from-[#3be749] to-[#776fff] opacity-[0.45]"
                style={{
                  clipPath:
                    "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
                }}
              />
            </div>
            <section className="px-4">
        <div className="mx-auto max-w-7xl">
          <div className="w-full flex flex-col justify-center items-center text-center gap-2 my-8">
          <Heading level={2} variant="default" className="text-center md:max-w-3xl">
          Two Platforms, One Unified AI Ecosystem.
          </Heading>
          <Subheading variant="muted" className="hidden md:block text-center text-xl">
          Revolutionize how you innovate and collaborate with AI.
          </Subheading>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            {/* rentprompts.com */}
        {/* <Card className="bg-card/50 backdrop-blur-lg card-border-enhanced">
              <CardContent className="p-6">
                <Heading level={3} variant="default" className="mb-4 text-center">rentprompts.com</Heading>
                <Subheading variant="muted" className="mb-6 text-center">The Ultimate AI Marketplace Transform your AI experience with</Subheading>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <Store className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2 text-card-foreground">AI Marketplace</h4>
                      <p className="text-sm text-muted-foreground">Buy, sell, and trade prompts, models, and apps to power your projects.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Grid className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2 text-card-foreground">AI App Store</h4>
                      <p className="text-sm text-muted-foreground">Discover pre-built apps to generate impactful content and save iterations.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Database className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2 text-card-foreground">Generate Hub</h4>
                      <p className="text-sm text-muted-foreground">Access free and premium text, image, audio, video models without subscriptions.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Sparkles className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2 text-card-foreground">Community</h4>
                      <p className="text-sm text-muted-foreground">Join an expert network, gain rewards, and grow your skills with curated resources.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Subheading variant="muted" className="md:hidden text-center text-xl">
            Revolutionize how you innovate and collaborate with AI.
            </Subheading>
            {/* rentprompts.ai */}
        {/* <Card className="bg-card/50 backdrop-blur-lg card-border-enhanced">
              <CardContent className="p-6">
                <Heading level={3} variant="default" className="mb-4 text-center">rentprompts.ai</Heading>
                <Subheading variant="muted" className="mb-6 text-center">Your AI App Studio Build smarter solutions without coding</Subheading>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <Code2 className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2 text-card-foreground">AI App Studio</h4>
                      <p className="text-sm text-muted-foreground">Design public or private apps with real-time previews and no-code.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Bot className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2 text-card-foreground">AI Agents</h4>
                      <p className="text-sm text-muted-foreground">Create intelligent, data-driven agents tailored to your needs.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Wand2 className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2 text-card-foreground">Collaborate</h4>
                      <p className="text-sm text-muted-foreground">Work with top AI engineers and share projects seamlessly.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Library className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2 text-card-foreground">API Integration</h4>
                      <p className="text-sm text-muted-foreground">Effortlessly integrate AI apps into your workflows.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <AlignEndHorizontal className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2 text-card-foreground">Easy Onboarding</h4>
                      <p className="text-sm text-muted-foreground">Easily onboard and manage your enterprise members.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="mt-6 text-center">
            <Subheading variant="muted" className="mb-8 text-lg">
            Unleash the power of AI with RentPrompts—innovate, create, and grow. Start your journey today!
            </Subheading>
          </div>
        </div>
      </section>

            <div
              className="hidden md:absolute md:bottom-16 md:left-[50rem] md:block md:transform-gpu md:blur-3xl -z-10"
              aria-hidden="true"
            >
              <div
                className="aspect-[1097/845] w-[68.5625rem] bg-gradient-to-r from-[#ff4694] to-[#776fff] opacity-25"
                style={{
                  clipPath:
                    "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
                }}
              />
            </div>
          </div>
        </div> */}


        {/*New section for showing platform */}
        <section className="py-16 px-6 sm:max-w-7xl  text-center ">
          <div className="max-w-3xl mx-auto mb-10">
            <Heading
              level={2}
              variant="default"
              className="text-center"
            >
              Two Platforms, One Unified AI Ecosystem.
            </Heading>
            <Subheading
              variant="muted"
              className="hidden md:block text-center text-xl"
            >
              Revolutionize how you innovate and collaborate with AI.
            </Subheading>
          </div>

          {/* Cards Container */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-8">
            {/* Card 1 */}
            <GlareHover
              glareColor="#ffffff"
              glareOpacity={0.15}
              glareAngle={-30}
              glareSize={300}
              transitionDuration={800}
              background="bg-background"
              className=" rounded-sm text-left overflow-hidden"
            >
              <div className="flex flex-col h-full min-h-[400px] md:min-h-[300px] mt-4 md:mt-10">
                {/* Text content */}
                <div className="p-4 md:p-10  flex-1 flex flex-col justify-between md:pr-4 mb-4 md:mb-0">
                  <div>
                    <p
                      className="text-sm md:text-lg text-muted-foreground font-semibold mb-3 md:mb-5"
                      style={{ letterSpacing: "0.2em" }}
                    >
                      rentprompts.com
                    </p>
                    <h3 className="text-xl md:text-2xl lg:text-2xl font-bold text-secondary-foreground mb-2 leading-tight">
                      The Ultimate AI Marketplace Transform your AI experience
                      with
                    </h3>
                    <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                      Enjoy dynamic effects that respond to your actions, making
                      every interaction delightful.
                    </p>
                  </div>
                </div>

                <div className="relative  ml-4 md:ml-10 rounded-tl-sm overflow-hidden min-h-[200px] md:min-h-[300px]">
                  <Image
                    src="https://focus.namirial.com/en/wp-content/uploads/sites/4/2023/09/AI-machine-learning.jpeg"
                    alt="Interactive Design"
                    fill
                    className="object-cover "
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    priority
                  />
                </div>
              </div>
            </GlareHover>

            {/* Card 2 */}
            <GlareHover
              glareColor="#ffffff"
              glareOpacity={0.25}
              glareAngle={-30}
              glareSize={300}
              transitionDuration={800}
              background="bg-background"
              className=" rounded-sm text-left overflow-hidden"
            >
              <div className="flex flex-col h-full min-h-[400px] md:min-h-[300px] mt-4 md:mt-10">
                {/* Text content */}
                <div className="p-4 md:p-10  flex-1 flex flex-col justify-between md:pr-4 mb-4 md:mb-0">
                  <div>
                    <p
                      className="text-sm md:text-lg text-muted-foreground font-semibold mb-3 md:mb-5"
                      style={{ letterSpacing: "0.2em" }}
                    >
                      rentprompts.ai
                    </p>
                    <h3 className="text-xl md:text-2xl lg:text-2xl font-bold text-secondary-foreground mb-2 leading-tight">
                      Your AI App Studio Build smarter solutions without coding
                    </h3>
                    <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                      AI App Studio, Design public or private apps with
                      real-time previews and no-code. AI Agents, Create
                      intelligent, data-driven agents tailored to your needs.
                    </p>
                  </div>
                </div>

                <div className="relative  ml-4 md:ml-10 rounded-tl-sm overflow-hidden min-h-[200px] md:min-h-[300px]">
                  <Image
                    src="https://media.istockphoto.com/id/1452604857/photo/businessman-touching-the-brain-working-of-artificial-intelligence-automation-predictive.jpg?s=612x612&w=0&k=20&c=GkAOxzduJbUKpS2-LX_l6jSKtyhdKlnPMo2ito4xpR4="
                    alt="Interactive Design"
                    fill
                    className="object-cover "
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    priority
                  />
                </div>
              </div>
            </GlareHover>
          </div>
        </section>



        {/* Info section */}
     {   
    //   <section className="mx-auto max-w-7xl px-4 py-12 text-indigo-400">
    //       <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end md:px-8">
    //         <Heading
    //           level={2}
    //           variant="gradient"
    //           className="text-center w-full"
    //         >
    //           Grow faster
    //           <span className="text-primary/90"> with our all in one </span>
    //           solution
    //         </Heading>
    //         {/* <motion.button
    //       whileHover={{ scale: 1.05 }}
    //       whileTap={{ scale: 0.95 }}
    //       className="whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 font-medium text-white shadow-xl transition-colors hover:bg-slate-700"
    //     >
    //       Learn more
    //     </motion.button> */}
    //       </div>
    //       <div className="mb-4 grid grid-cols-12 gap-4">
    //         <BounceCard className="col-span-12 md:col-span-4 relative group overflow-hidden">
    //           <CardTitle>Pay-as-you Go</CardTitle>
    //           <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-primary to-accent p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
    //             {/* Responsive Background Image */}
    //             <Image
    //               fill
    //               src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/vz1.webp`}
    //               alt="image"
    //               className="-z-10 object-cover object-top rounded-t-2xl transition-transform duration-[250ms]"
    //             />
    //             {/* Text Overlay with Background Change */}
    //           </div>
    //           <div className="absolute bottom-4 left-4 right-4 pb-6 translate-y-8 rounded-t-2xl bg-gradient-to-br from-primary p-2 to-accent transition-transform duration-[250ms] group-hover:translate-y-6 group-hover:rotate-[-2deg]">
    //             <span className="block text-center font-semibold text-emerald-50">
    //               Buy and sell prompts, models, and complete AI applications
    //             </span>
    //           </div>
    //           {/* <span className="absolute -bottom-1 left-2 right-2 text-center group-hover:scale-110 transition-all duration-200 font-semibold text-indigo-600 bg-white/70 backdrop-blur-sm p-2 rounded-md  duration-[250ms] group-hover:opacity-100 group-hover:text-indigo-800 ">
    //   Buy and sell prompts, models, and complete AI applications
    // </span> */}
    //         </BounceCard>
    //         <BounceCard className="col-span-12 md:col-span-8">
    //           <CardTitle>Launch your Ideas with a One click</CardTitle>
    //           <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-primary to-accent p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
    //             {/* Responsive Background Image */}
    //             <Image
    //               fill
    //               src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/aiclick.webp`}
    //               alt="image"
    //               className="-z-10 object-cover object-right-top rounded-t-2xl transition-transform duration-[250ms]"
    //             />
    //             {/* Text Overlay with Background Change */}
    //           </div>
    //           <div className="absolute bottom-4 left-4 right-4 pb-6 translate-y-8 rounded-t-2xl bg-gradient-to-br from-amber-400 to-orange-400 transition-transform duration-[250ms] group-hover:translate-y-6 group-hover:rotate-[-2deg]">
    //             <span className="block text-center font-semibold text-emerald-50">
    //               Create and deploy AI applications with our powerful tools
    //             </span>
    //           </div>
    //         </BounceCard>
    //       </div>
    //       <div className="grid grid-cols-12 gap-4">
    //         <BounceCard className="col-span-12 md:col-span-8">
    //           <CardTitle>Share your Work. Get Paid.</CardTitle>
    //           <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-primary to-accent p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
    //             <Image
    //               fill
    //               src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/shareEarn.webp`}
    //               alt="image"
    //               className="-z-10 object-cover object-right-top rounded-t-2xl transition-transform duration-[250ms]"
    //             />
    //           </div>
    //           <div className="absolute bottom-4 left-4 right-4 pb-6 translate-y-8 rounded-t-2xl bg-gradient-to-br from-green-400 to-emerald-400 transition-transform duration-[250ms] group-hover:translate-y-6 group-hover:rotate-[-2deg]">
    //             <span className="block text-center font-semibold text-emerald-50">
    //               Build and train AI agents for your specific needs
    //             </span>
    //           </div>
    //         </BounceCard>
    //         <BounceCard className="col-span-12 md:col-span-4">
    //           <CardTitle>Seamless Integration</CardTitle>
    //           <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-secondary to-accent p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
    //             <Icons.easyIng className="w-full" />
    //           </div>
    //           <div className="absolute bottom-4 pb-6 left-4 right-4 translate-y-8 rounded-t-2xl bg-gradient-to-br from-pink-400 to-red-400 transition-transform duration-[250ms] group-hover:translate-y-6 group-hover:rotate-[-2deg]">
    //             <span className="block text-center font-semibold text-red-50">
    //               Integrate AI capabilities directly into your applications
    //             </span>
    //           </div>
    //         </BounceCard>
    //       </div>
    //     </section>
}

        {/* New Info Section */}
        <InfoWidget/>
        
        {/* CTA Section */}
        {/* <section className="">
          <div className="mx-auto">
            <Card className="overflow-hidden bg-card/50 backdrop-blur-xl transition-all">
              <CardContent className="flex flex-col items-center gap-6 py-20 text-center">
                <Icons.communityLogo />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative h-64 w-64 md:h-96 md:w-96">
                    <div className="absolute inset-0 animate-pulse rounded-full bg-amber-500/20 blur-3xl" />
                    <div className="absolute inset-0 animate-pulse rounded-full bg-accent/20 blur-3xl animation-delay-1000" />
                  </div>
                </div>
                <Heading
                  level={2}
                  variant="default"
                  className="text-3xl md:text-4xl"
                >
                  Ready to Start Your AI Journey?
                </Heading>
                <Subheading variant="muted" className="max-w-2xl text-lg">
                  Join our community of creators and innovators. Start building,
                  sharing, and monetizing your AI assets, Apps and Workflows
                  today.
                </Subheading>
                <Link href="https://discord.gg/kPkYbzMvN3" target="_blank">
                  <Button variant="outline" size="lg" className="h-11 px-8 bg-muted text-muted-foreground border-2 border-border">
                    Get Started Now
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </section> */}


        <CTASection/>
      </MaxWidthWrapper>
    </>
  );
};

export default WhoWeAre;
