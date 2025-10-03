"use client";
import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import ImageSlider from "@/components/ImageSlider";
import DescriptionToggle from "@/components/DescriptionToggle";
import StarRating from "@/components/RatingStar";
import ScrollAnimations from "@/components/ScrollAnimations";
import { cn } from "@/lib/utils";
import GetPrompt from "@/components/ui/GetPrompt";
import AiAppCommentsSection from "@/components/AiAppCommentsSection";
import LikeButton from "@/components/RappLikeButton";
import RentForm from "@/components/rent/RentForm";
import AiAppShareButton from "@/components/AiAppShareButton";
import AiAppWishlistButton from "@/components/AiAppWishlistButton";
import AiAppStickyHeader from "@/components/AiAppStickyHeader";

interface AiAppDetailsClientProps {
  rapp: any;
  user: any;
  validUrls: string[];
  likes: number;
  isInitiallyLiked: boolean;
  promptCost: number | null;
  totalPrice: number;
  overviewContent: string;
  reviewsContent: string;
  reviewsArray: any[];
  faqItems: any[];
  faqFallback: string;
  createdTimeLabel: string;
}

const AiAppDetailsClient = ({
  rapp,
  user,
  validUrls,
  likes,
  isInitiallyLiked,
  promptCost,
  totalPrice,
  overviewContent,
  reviewsContent,
  reviewsArray,
  faqItems,
  faqFallback,
  createdTimeLabel,
}: AiAppDetailsClientProps) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [likeCount, setLikeCount] = useState(likes);
  const [liked, setLiked] = useState(isInitiallyLiked);

  const handleLikeChange = useCallback((nextLikes: number, isLike: boolean) => {
    setLikeCount(nextLikes);
    setLiked(isLike);
  }, []);

  const heroMeta = useMemo(
    () => [
      { label: "Model type", value: rapp.modelType },
      { label: "Model name", value: rapp.modelName },
      { label: "Created", value: createdTimeLabel },
      { label: "Likes", value: `${likeCount}` },
    ],
    [createdTimeLabel, likeCount, rapp.modelName, rapp.modelType]
  );

  return (
    <div className="min-h-screen bg-background pt-16 md:pt-20">
      <AiAppStickyHeader
        appId={rapp.id}
        appName={rapp.name}
        appSlug={rapp.slug}
        totalPrice={totalPrice}
        previewImage={validUrls?.[0]}
        likes={likeCount}
        isInitiallyLiked={liked}
        userId={user?.id ?? null}
        onLikeChange={handleLikeChange}
      />
      <div className="bg-card border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-8 md:py-10 lg:px-8">
          <ScrollAnimations animation="slideUp" delay={100}>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
              <div className="w-full lg:w-1/2">
                <div className="overflow-hidden rounded-2xl bg-accent shadow-lg">
                  <div className="h-[320px] sm:h-[420px]">
                    <ImageSlider urls={validUrls} selectedIndex={selectedImageIndex} onArrowClick={() => {}} />
                  </div>
                </div>
                {validUrls.length > 1 && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {validUrls.slice(0, 6).map((url, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setSelectedImageIndex(index)}
                        className={cn(
                          "h-16 w-16 overflow-hidden rounded-xl border transition hover:scale-105",
                          selectedImageIndex === index ? "border-primary ring-2 ring-primary/40" : "border-border"
                        )}
                      >
                        <Image
                          src={url}
                          alt={`Preview ${index + 1}`}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="w-full space-y-6 lg:w-1/2">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1 space-y-3">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground leading-tight">
                      {rapp.name}
                    </h1>
                    <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2">
                        <div className="h-10 w-10 overflow-hidden rounded-full">
                          <Image
                            src={
                              rapp.creatorProfile?.url ??
                              "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/6c4457344663501.647c92db82cef-1-1024x1024.jpg"
                            }
                            alt="Creator avatar"
                            width={40}
                            height={40}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <Link
                          prefetch={true}
                          href={`/users/${rapp.creatorName}`}
                          className="text-muted-foreground transition-colors hover:text-foreground first-letter:uppercase"
                        >
                          {rapp.creatorName ?? "Anonymous"}
                        </Link>
                      </div>
                      <div className="flex items-center gap-1 text-green-500">
                        <Check className="h-4 w-4" />
                        <span className="text-xs uppercase tracking-wide">Approved</span>
                      </div>
                      <span className="text-xs uppercase tracking-wide text-muted-foreground">{createdTimeLabel}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-2">
                    <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium uppercase tracking-wide text-accent-foreground">
                      {rapp.modelType}
                    </span>
                    <span className="rounded-full bg-secondary/60 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-foreground">
                      {rapp.modelName}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl sm:text-4xl font-bold text-white">
                        {totalPrice === 0 ? "FREE" : totalPrice}
                      </span>
                      {totalPrice !== 0 && (
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Coin"
                          width={28}
                          height={28}
                        />
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <LikeButton
                        productId={rapp.id}
                        userId={user?.id ?? null}
                        initialLikes={likeCount}
                        isInitiallyLiked={liked}
                        onLikeChange={handleLikeChange}
                      />
                      <AiAppShareButton
                        appName={rapp.name}
                        appUrl={`${process.env.NEXT_PUBLIC_SITE_URL ?? process.env.PAYLOAD_PUBLIC_SITE_URL ?? "https://rentprompts.ai"}/ai-apps/${rapp.slug}`}
                        appImage={validUrls?.[0]}
                      />
                      <AiAppWishlistButton
                        appId={rapp.id}
                        userId={user?.id ?? null}
                        initialWishlisted={false}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <StarRating rappId={rapp.id} user={user} />
                      <span className="text-sm text-muted-foreground">
                        {user ? "Rate this app" : "Login to rate"}
                      </span>
                    </div>
                    <a
                      href={user ? `/ai-apps/${rapp.slug}?run=true` : "/login"}
                      className="group relative inline-flex items-center justify-center rounded-[var(--radius)] border border-border bg-gradient-to-r from-primary to-secondary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-lg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    >
                      <span className="relative z-10">Try Now</span>
                      <span className="pointer-events-none absolute inset-0 rounded-[var(--radius)] bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    </a>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    <DescriptionToggle description={rapp.description} />
                  </div>

                  {rapp.affiliated_with && (
                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      <span>Affiliated with:</span>
                      <a
                        href={rapp.affiliated_with}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        {rapp.affiliated_with.substring(0, 40)}
                        {rapp.affiliated_with.length > 40 ? "…" : ""}
                      </a>
                    </div>
                  )}

                  {rapp.getprompt && user?.id !== rapp.creatorId && rapp?.status === "approved" && (
                    <div className="pt-2 text-sm text-muted-foreground">
                      Preview this app experience from the sidebar card below.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </ScrollAnimations>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <ScrollAnimations animation="fadeIn" delay={200}>
              <div className="rounded-xl border border-border/60 bg-card/80 p-6 shadow-lg">
                <h2 className="text-2xl font-semibold text-foreground">Overview</h2>
                <div className="prose prose-sm mt-4 max-w-none text-foreground dark:prose-invert whitespace-pre-wrap">
                  {overviewContent}
                </div>
              </div>
            </ScrollAnimations>

            <ScrollAnimations animation="slideUp" delay={300}>
              <AiAppCommentsSection
                rappId={rapp.id}
                user={user}
                reviewsContent={reviewsContent}
                reviewsArray={reviewsArray}
              />
            </ScrollAnimations>

            <ScrollAnimations animation="slideUp" delay={350}>
              <div className="rounded-xl border border-border/60 bg-card/80 p-6 shadow-lg">
                <h2 className="text-2xl font-semibold text-foreground">FAQ</h2>
                {faqItems.length > 0 ? (
                  <div className="mt-4 space-y-4">
                    {faqItems.map((faq, index) => (
                      <div key={faq.id ?? index} className="rounded-xl border border-border/60 bg-background/60 p-4">
                        <h4 className="text-base font-semibold text-card-foreground">
                          {faq.question ?? `FAQ ${index + 1}`}
                        </h4>
                        <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">
                          {faq.answer ?? faq.response ?? faq.description ?? "We will add the response soon."}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : faqFallback && faqFallback.toString().trim().length > 0 ? (
                  <p className="mt-4 text-sm text-muted-foreground whitespace-pre-wrap">{faqFallback}</p>
                ) : (
                  <p className="mt-4 text-sm text-muted-foreground">No FAQs have been added for this app yet.</p>
                )}
              </div>
            </ScrollAnimations>
          </div>

          <div className="space-y-6">
            <ScrollAnimations animation="slideLeft" delay={200}>
              <div className="rounded-xl border border-border/60 bg-card/80 p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-foreground">App Details</h3>
                <dl className="mt-4 space-y-3 text-sm text-muted-foreground">
                  {heroMeta.map((item) => (
                    <div key={item.label} className="flex items-center justify-between">
                      <dt>{item.label}</dt>
                      <dd className="text-foreground font-medium uppercase">{item.value}</dd>
                    </div>
                  ))}
                  {rapp.affiliated_with && (
                    <div className="flex items-center justify-between">
                      <dt>Affiliated</dt>
                      <dd>
                        <a
                          href={rapp.affiliated_with}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline"
                        >
                          Visit
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </ScrollAnimations>


            <ScrollAnimations animation="slideLeft" delay={300}>
              <div className="rounded-xl border border-border/60 bg-card/80 p-6 shadow-lg space-y-2">
                <h3 className="text-lg font-semibold text-foreground">What you get</h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    Ready-to-use workflow
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    Lifetime updates
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    Priority support
                  </li>
                </ul>
              </div>
            </ScrollAnimations>
          </div>
        </div>

        <ScrollAnimations animation="slideUp" delay={400}>
          <div className="mt-12 space-y-6">
            <div className="rounded-3xl border border-border/60 bg-card card-border-enhanced shadow-xl">
              <RentForm rapp={rapp} user={user} />
            </div>
            <p className="text-center text-sm text-muted-foreground">
              Need help?
              <Link
                href="https://discordapp.com/channels/1179720072370065428/1280188340108525661"
                target="_blank"
                className="ml-1 text-primary underline"
              >
                Contact Support Team
              </Link>
            </p>
          </div>
        </ScrollAnimations>
      </div>
    </div>
  );
};

export default AiAppDetailsClient;
