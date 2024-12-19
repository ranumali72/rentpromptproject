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

const WhoWeAre = () => {
  return (
    <>
      <MaxWidthWrapper className="px-0 md:px-10 rounded md:rounded-lg">
        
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
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="bg-white/10 hover:bg-white/20 backdrop-blur-lg border border-white/20">
                  Explore Marketplace
                </Button>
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

      {/* Features Section */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-center text-3xl font-bold md:text-4xl">
            Your Gateway to AI Innovation
          </h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-white/5 backdrop-blur-lg">
              <CardContent className="flex flex-col items-center p-6 text-center">
                <Store className="mb-4 h-12 w-12 text-purple-400" />
                <h3 className="mb-2 text-xl font-semibold">AI Marketplace</h3>
                <p className="text-gray-300">
                  Buy and sell prompts, models, and complete AI applications
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/5 backdrop-blur-lg">
              <CardContent className="flex flex-col items-center p-6 text-center">
                <Wand2 className="mb-4 h-12 w-12 text-purple-400" />
                <h3 className="mb-2 text-xl font-semibold">AI Studio</h3>
                <p className="text-gray-300">
                  Create and deploy AI applications with our powerful tools
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/5 backdrop-blur-lg">
              <CardContent className="flex flex-col items-center p-6 text-center">
                <Bot className="mb-4 h-12 w-12 text-purple-400" />
                <h3 className="mb-2 text-xl font-semibold">Custom Agents</h3>
                <p className="text-gray-300">
                  Build and train AI agents for your specific needs
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/5 backdrop-blur-lg">
              <CardContent className="flex flex-col items-center p-6 text-center">
                <Code2 className="mb-4 h-12 w-12 text-purple-400" />
                <h3 className="mb-2 text-xl font-semibold">API Access</h3>
                <p className="text-gray-300">
                  Integrate AI capabilities directly into your applications
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Platform Showcase */}
      <section className="px-4 py-20">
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
      </section>

      {/* Comparison Section */}
      <section className="px-4 py-20 bg-gradient-to-b from-white/5 to-transparent">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-12 text-center text-3xl font-bold md:text-4xl">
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
            <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              Explore Both Platforms
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-center text-3xl font-bold md:text-4xl">
            Explore Categories
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Link
              href="#"
              className="group relative overflow-hidden rounded-lg bg-purple-900/20 p-6 backdrop-blur transition-all hover:bg-purple-900/40"
            >
              <Grid className="mb-4 h-8 w-8 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold">Prompts</h3>
              <p className="text-gray-300">
                Discover and share powerful prompts for any use case
              </p>
            </Link>
            <Link
              href="#"
              className="group relative overflow-hidden rounded-lg bg-purple-900/20 p-6 backdrop-blur transition-all hover:bg-purple-900/40"
            >
              <Library className="mb-4 h-8 w-8 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold">Assets</h3>
              <p className="text-gray-300">
                Browse our collection of AI-ready assets and resources
              </p>
            </Link>
            <Link
              href="#"
              className="group relative overflow-hidden rounded-lg bg-purple-900/20 p-6 backdrop-blur transition-all hover:bg-purple-900/40"
            >
              <Database className="mb-4 h-8 w-8 text-purple-400" />
              <h3 className="mb-2 text-xl font-semibold">Datasets</h3>
              <p className="text-gray-300">
                Find the perfect training data for your AI models
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <Card className="overflow-hidden bg-purple-900/20 backdrop-blur transition-all hover:bg-purple-900/40">
            <CardContent className="flex flex-col items-center gap-6 p-12 text-center">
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
                AI assets today.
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
