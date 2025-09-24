
'use client';

import { Card, CardContent } from '../ui/card';
import { Store, Grid, Database, Sparkles, Code2, Bot, Wand2, Library, AlignEndHorizontal } from 'lucide-react';
import React from 'react';

const TestimonialSection = React.memo(() => {
  return (
    <div className="my-12 sm:max-w-7xl">
          <div className="relative overflow-hidden px-4 shadow-xl sm:rounded-3xl md:px-10  lg:px-20">
            <div className="absolute -z-10 inset-0 bg-dash mix-blend-multiply" />
            <div
              className="absolute -left-80 -top-56 transform-gpu blur-3xl -z-10"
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
            <section className="px-4">
        <div className="mx-auto max-w-7xl">
          <div className="w-full flex flex-col justify-center items-center text-center gap-2 my-8">
          <h2 className="text-center md:max-w-3xl text-gray-300 text-3xl font-bold md:text-3xl">
          Two Platforms, One Unified AI Ecosystem.
          </h2>
          <p className="hidden md:block text-center text-gray-300 text-xl">Revolutionize how you innovate and collaborate with AI.

          </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            {/* rentprompts.com */}
            <Card className="bg-white/5 backdrop-blur-lg border border-white/10">
              <CardContent className="p-6">
                <h3 className="mb-4 text-2xl font-semibold text-center">rentprompts.com</h3>
                <p className="mb-6 text-center text-gray-300">The Ultimate AI Marketplace Transform your AI experience with</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <Store className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">AI Marketplace</h4>
                      <p className="text-sm text-gray-300">Buy, sell, and trade prompts, models, and apps to power your projects.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Grid className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">AI App Store</h4>
                      <p className="text-sm text-gray-300">Discover pre-built apps to generate impactful content and save iterations.

                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Database className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Generate Hub</h4>
                      <p className="text-sm text-gray-300">Access free and premium text, image, audio, video models without subscriptions.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Sparkles className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Community</h4>
                      <p className="text-sm text-gray-300">Join an expert network, gain rewards, and grow your skills with curated resources.

                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <p className="md:hidden text-center text-gray-300 text-xl">Revolutionize how you innovate and collaborate with AI.

</p>
            {/* rentprompts.ai */}
            <Card className="bg-white/5 backdrop-blur-lg border border-white/10">
              <CardContent className="p-6">
                <h3 className="mb-4 text-2xl font-semibold text-center">rentprompts.ai</h3>
                <p className="mb-6 text-center text-gray-300">Your AI App Studio Build smarter solutions without coding</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <Code2 className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">AI App Studio</h4>
                      <p className="text-sm text-gray-300">Design public or private apps with real-time previews and no-code.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Bot className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">AI Agents</h4>
                      <p className="text-sm text-gray-300">Create intelligent, data-driven agents tailored to your needs.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Wand2 className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Collaborate</h4>
                      <p className="text-sm text-gray-300">Work with top AI engineers and share projects seamlessly.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Library className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">API Integration</h4>
                      <p className="text-sm text-gray-300">Effortlessly integrate AI apps into your workflows.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <AlignEndHorizontal className="h-6 w-6 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold mb-2">Easy Onboarding</h4>
                      <p className="text-sm text-gray-300">Easily onboard and manage your enterprise members.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="mt-6 text-center">
            <p className="mb-8 text-lg text-gray-300">
            Unleash the power of AI with RentPrompts—innovate, create, and grow. Start your journey today!
            </p>
            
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
        </div>
  );
});

export default TestimonialSection;
