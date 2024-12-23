import Image from "next/image";
import { Icons } from "../Icons";
import MaxWidthWrapper from "../MaxWidthWrapper";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Bot, Code2, Database, Grid, Library, Sparkles, Store, Wand2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import Link from "next/link";
import MagneticButton from "./MagnaticButton";
import ButtonRotatingBackgroundGradient from "./moderngradiant";
import PortalSvg from "./portalSvg";
import {
  useMotionTemplate,
  useMotionValue,
  motion,
  animate,
} from "framer-motion";
import { BounceCard, CardTitle } from "./BounceCard";


const WhoWeAre = () => {
  return (
    <>
      <MaxWidthWrapper className="px-0 md:px-10 rounded md:rounded-lg">
        
      <div className="relative pt-14">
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
          <section className="relative px-4 py-20 md:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            <div className="flex flex-col justify-center">
              <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
                The Ultimate AI
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  {" "}
                  Marketplace & Studio
                </span>
              </h1>
              <p className="mb-8 text-lg text-gray-300 md:text-xl">
                Discover, create, and monetize AI assets. From prompts to full applications, rentprompts is
                your one-stop platform for generative AI innovation.
              </p>
              <div className="flex flex-row gap-4">
                <button className="bg-indigo-500 text-white font-medium py-2 px-4 rounded transition-all hover:bg-indigo-600 active:scale-95">
                  Explore Marketplace
                </button>
                <Button size="lg" variant="outline" className="border-purple-700 text-purple-400">
                  Launch AI Studio
                </Button>
              
              </div>
            </div>
            <div className="relative flex flex-col items-center justify-center aspect-square md:aspect-auto">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative h-64 w-64 md:h-96 md:w-96">
                  <div className="absolute inset-0 animate-pulse rounded-full bg-purple-500/20 blur-3xl" />
                  <div className="absolute inset-0 animate-pulse rounded-full bg-pink-500/20 blur-3xl animation-delay-1000" />
                </div>
              </div>
              <PortalSvg className="w-3/4 h-3/4"/>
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
        <div className="mx-auto my-12 max-w-7xl">
          <div className="relative overflow-hidden px-6 shadow-xl sm:rounded-3xl sm:px-10 sm:py-24 md:px-12 lg:px-20">
            <div className="absolute -z-10 inset-0 bg-gray-900/90 mix-blend-multiply" />
            <div
              className="absolute -left-80 -top-56 transform-gpu blur-3xl"
              aria-hidden="true"
            >
              <div
                className="aspect-[1097/845] w-[68.5625rem] bg-gradient-to-r from-[#ff4694] to-[#776fff] opacity-[0.45]"
                style={{
                  clipPath:
                    "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
                }}
              />
            </div>
            <section className="px-4 py-8 ">
        <div className="mx-auto max-w-7xl">
          <h2 className=" text-center text-gray-300 text-3xl py-2 font-bold md:text-4xl">
            Two Powerful Platforms, One Ecosystem
          </h2>
          <div className="grid gap-8 md:grid-cols-2">
            {/* rentprompts.com */}
            <Card className="bg-white/5 backdrop-blur-lg border border-white/10">
              <CardContent className="p-6">
                <h3 className="mb-4 text-2xl font-semibold text-center">rentprompts.com</h3>
                <p className="mb-6 text-center text-gray-300">Your AI Asset Marketplace</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <Store className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Digital Marketplace</h4>
                      <p className="text-sm text-gray-300">Buy, sell, and trade AI assets including prompts, models, and applications.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Grid className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Asset Categories</h4>
                      <p className="text-sm text-gray-300">Organized categories for easy discovery of AI resources.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Database className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Training Data Sets</h4>
                      <p className="text-sm text-gray-300">Access curated datasets for model training and fine-tuning.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Sparkles className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Creator Tools</h4>
                      <p className="text-sm text-gray-300">Tools to package and publish your AI assets for sale.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* rentprompts.ai */}
            <Card className="bg-white/5 backdrop-blur-lg border border-white/10">
              <CardContent className="p-6">
                <h3 className="mb-4 text-2xl font-semibold text-center">rentprompts.ai</h3>
                <p className="mb-6 text-center text-gray-300">Your AI Development Studio</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <Code2 className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Visual AI Editor</h4>
                      <p className="text-sm text-gray-300">Drag-and-drop interface for creating AI applications without coding.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Bot className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Agent Creation</h4>
                      <p className="text-sm text-gray-300">Build and train custom AI agents for specific tasks and industries.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Wand2 className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Model Fine-tuning</h4>
                      <p className="text-sm text-gray-300">Tools to customize and improve AI models for your specific needs.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Library className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Asset Integration</h4>
                      <p className="text-sm text-gray-300">Seamlessly integrate marketplace assets into your projects.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="mt-12 text-center">
            <p className="mb-6 text-lg text-gray-300">
              Experience the synergy of our marketplace and development studio. Create, share, and monetize your AI innovations all in one place.
            </p>
            
          </div>
        </div>
      </section>

            <div
              className="hidden md:absolute md:bottom-16 md:left-[50rem] md:block md:transform-gpu md:blur-3xl"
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
        </div>

        {/* Info section */}
        <section className="mx-auto max-w-7xl px-4 py-12 text-indigo-400">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end md:px-8">
        <h2 className="max-w-lg text-4xl font-bold md:text-5xl">
          Grow faster with our
          <span className="text-primary/90"> all in one solution</span>
        </h2>
        {/* <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 font-medium text-white shadow-xl transition-colors hover:bg-slate-700"
        >
          Learn more
        </motion.button> */}
      </div>
      <div className="mb-4 grid grid-cols-12 gap-4">
      <BounceCard className="col-span-12 md:col-span-4 relative group overflow-hidden">
  <CardTitle>Pay-as-you Go</CardTitle>
  <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-violet-400 to-indigo-400 p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
    {/* Responsive Background Image */}
    <Image
      fill
      src="./vz1.png"
      alt="image"
      className="-z-10 object-cover object-top rounded-t-2xl transition-transform duration-[250ms]"
    />
    {/* Text Overlay with Background Change */}
    
  </div>
  <span className="absolute -bottom-1 left-2 right-2 text-center group-hover:scale-110 transition-all duration-200 font-semibold text-indigo-600 bg-white/70 backdrop-blur-sm p-2 rounded-md  duration-[250ms] group-hover:opacity-100 group-hover:text-indigo-800 ">
      Buy and sell prompts, models, and complete AI applications
    </span>
</BounceCard>


        <BounceCard className="col-span-12 md:col-span-8">
          <CardTitle>Launch your Ideas with a One click</CardTitle>
          <div className="absolute bottom-0 left-4 right-4 top-16 translate-y-8 rounded-t-2xl bg-gradient-to-br from-violet-400 to-indigo-400 p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
    {/* Responsive Background Image */}
    <Image
      fill
      src="./aiclick.png"
      alt="image"
      className="-z-10 object-cover object-right-top rounded-t-2xl transition-transform duration-[250ms]"
    />
    {/* Text Overlay with Background Change */}
    
  </div>
  <span className="absolute -bottom-1 left-2 right-2 text-center group-hover:scale-110 transition-all duration-200 font-semibold text-indigo-600 bg-white/70 backdrop-blur-sm p-2 rounded-md  duration-[250ms] group-hover:opacity-100 group-hover:text-indigo-800 ">
  Create and deploy AI applications with our powerful tools
    </span>
         
        </BounceCard>
      </div>
      <div className="grid grid-cols-12 gap-4">
        <BounceCard className="col-span-12 md:col-span-8">
          <CardTitle>Custom Agents</CardTitle>
          <div className="absolute bottom-0 left-4 right-4 top-32 translate-y-8 rounded-t-2xl bg-gradient-to-br from-green-400 to-emerald-400 p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
            <span className="block text-center font-semibold text-emerald-50">
            Build and train AI agents for your specific needs
            </span>
          </div>
        </BounceCard>
        <BounceCard className="col-span-12 md:col-span-4">
          <CardTitle>API Access</CardTitle>
          <div className="absolute bottom-0 left-4 right-4 top-32 translate-y-8 rounded-t-2xl bg-gradient-to-br from-pink-400 to-red-400 p-4 transition-transform duration-[250ms] group-hover:translate-y-4 group-hover:rotate-[2deg]">
            <span className="block text-center font-semibold text-red-50">
            Integrate AI capabilities directly into your applications
            </span>
          </div>
        </BounceCard>
      </div>
    </section>


      

      {/* Platform Showcase */}
      {/* <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <Tabs defaultValue="marketplace" className="mx-auto max-w-3xl">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="marketplace" className="text-lg">
                Marketplace
              </TabsTrigger>
              <TabsTrigger value="studio" className="text-lg">
                AI Studio
              </TabsTrigger>
            </TabsList>
            <TabsContent value="marketplace" className="mt-8">
              <div className="grid gap-8 md:grid-cols-3">
                <Card className="overflow-hidden bg-white/5 backdrop-blur-lg">
                  <CardContent className="p-0">
                    <div className="aspect-video w-full bg-purple-800">
                      <Image
                        src="/placeholder.svg"
                        alt="Prompt Preview"
                        width={400}
                        height={225}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h4 className="mb-2 font-semibold">Premium Prompts</h4>
                      <p className="text-sm text-gray-300">
                        High-quality prompts for various AI models
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="overflow-hidden bg-white/5 backdrop-blur-lg">
                  <CardContent className="p-0">
                    <div className="aspect-video w-full bg-purple-800">
                      <Image
                        src="/placeholder.svg"
                        alt="Model Preview"
                        width={400}
                        height={225}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h4 className="mb-2 font-semibold">Fine-tuned Models</h4>
                      <p className="text-sm text-gray-300">
                        Specialized models for specific use cases
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="overflow-hidden bg-white/5 backdrop-blur-lg">
                  <CardContent className="p-0">
                    <div className="aspect-video w-full bg-purple-800">
                      <Image
                        src="/placeholder.svg"
                        alt="Dataset Preview"
                        width={400}
                        height={225}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <h4 className="mb-2 font-semibold">Training Data</h4>
                      <p className="text-sm text-gray-300">
                        Curated datasets for model training
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            <TabsContent value="studio" className="mt-8">
              <div className="grid gap-8">
                <Card className="overflow-hidden bg-white/5 backdrop-blur-lg">
                  <CardContent className="p-6">
                    <div className="mb-6 flex items-center gap-4">
                      <Sparkles className="h-8 w-8 text-purple-400" />
                      <h4 className="text-xl font-semibold">AI Application Builder</h4>
                    </div>
                    <p className="mb-4 text-gray-300">
                      Create powerful AI applications with our intuitive drag-and-drop interface. No coding
                      required.
                    </p>
                    <div className="aspect-video w-full overflow-hidden rounded-lg bg-purple-800">
                      <Image
                        src="/placeholder.svg"
                        alt="Studio Interface"
                        width={800}
                        height={450}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section> */}

      {/* Comparison Section */}
      
      {/* Categories Section */}
      {/* <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-center text-3xl font-bold md:text-4xl">
            Explore Categories
          </h2>
          <div className='grid grid-rows-10  grid-cols-12 grid-flow-col gap-2  pt-10'>
        <div className='row-start-1 col-span-2 row-end-6  dark:bg-gray-800 bg-gray-100 grid place-content-center h-full lg:rounded-xl rounded-md'>
        <Grid className="mb-4 h-8 w-8 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold">Prompts</h3>
              <p className="text-gray-300">
                Discover and share powerful prompts for any use case
              </p>
        </div>
        <div className='row-start-6 row-end-11  col-span-2 dark:bg-gray-800 bg-gray-100 grid place-content-center h-full lg:rounded-xl rounded-md'>
        <Library className="mb-4 h-8 w-8 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold">Assets</h3>
              <p className="text-gray-300">
                Browse our collection of AI-ready assets and resources
              </p>
        </div>
        <div className='row-start-3 row-end-9  col-span-2 dark:bg-gray-800 bg-gray-100 grid place-content-center h-full lg:rounded-xl rounded-md'>
        <Database className="mb-4 h-8 w-8 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold">Datasets</h3>
              <p className="text-gray-300">
                Find the perfect training data for your AI models
              </p>
        </div>
        <div className='row-start-1 col-span-2 row-end-6  dark:bg-gray-800 bg-gray-100 grid place-content-center h-full lg:rounded-xl rounded-md'>
        <Grid className="mb-4 h-8 w-8 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold">Prompts</h3>
              <p className="text-gray-300">
                Discover and share powerful prompts for any use case
              </p>
        </div>
        <div className='row-start-6 row-end-11  col-span-2 dark:bg-gray-800 bg-gray-100 grid place-content-center h-full lg:rounded-xl rounded-md'>
        <Library className="mb-4 h-8 w-8 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold">Assets</h3>
              <p className="text-gray-300">
                Browse our collection of AI-ready assets and resources
              </p>
        </div>
        <div className='row-start-3 row-end-9  col-span-2 dark:bg-gray-800 bg-gray-100 grid place-content-center h-full lg:rounded-xl rounded-md'>
        <Database className="mb-4 h-8 w-8 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold">Datasets</h3>
              <p className="text-gray-300">
                Find the perfect training data for your AI models
              </p>
        </div>
       
      </div>
        </div>
      </section> */}
       
      
      {/* CTA Section */}
      <section className="px-4">
        <div className="mx-auto max-w-6xl">
          <Card className="overflow-hidden bg-purple-900/20 backdrop-blur transition-all hover:bg-purple-900/40">          
            <CardContent className="flex flex-col items-center gap-6 p-12 text-center">
            <Icons.communityLogo />
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative h-64 w-64 md:h-96 md:w-96">
                  <div className="absolute inset-0 animate-pulse rounded-full bg-purple-500/20 blur-3xl" />
                  <div className="absolute inset-0 animate-pulse rounded-full bg-pink-500/20 blur-3xl animation-delay-1000" />
                </div>
          </div>
              <h2 className="text-3xl font-bold md:text-4xl">
                Ready to Start Your AI Journey?
              </h2>
              <p className="max-w-2xl text-lg text-gray-300">
                Join our community of creators and innovators. Start building, sharing, and monetizing your
                AI assets, Apps and Workflows today.
              </p>
              <Link href="https://discord.gg/kPkYbzMvN3" target="_blank">
                <MagneticButton>
                  <ButtonRotatingBackgroundGradient>
                   Get Started Now
                   </ButtonRotatingBackgroundGradient>
                </MagneticButton>
                </Link>
            </CardContent>
          </Card>
        </div>
      </section>
      </MaxWidthWrapper>
    </>
  );
};
export default WhoWeAre;
