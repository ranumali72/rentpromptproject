import Link from "next/link";
import React from "react";
import { Icons } from "./Icons";
import CookiePreferencesLink from "./consent/CookiePreferencesLink";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="">
      <div className="max-w-screen-xl px-4 py-16 md:py-20 mx-auto sm:px-6 lg:px-8 bg-background flex flex-col gap-10">
        <div className="flex flex-col lg:flex-row gap-10 ">
          <div className="pl-0 lg:pl-12 items-center grid-col-2 lg:items-start lg:justify-start justify-center">
            <Link
              href="/"
              aria-label="RentPrompts — Home"
              className="flex lg:items-start items-center lg:justify-start justify-center lg:ml-0"
            >
              <Icons.fulllogo className="h-12 w-auto fill-primary" aria-hidden="true" />
              {/* <h1 className="text-xl ml-2 italic font-semibold md:block">
                RENTPROMPTS
              </h1> */}
            </Link>
            {/* <div className="flex lg:items-center lg:justify-start items-center justify-center">
              <p className="max-w-xs mt-4 lg:mt-2 text-sm text-center lg:text-left text-muted-foreground">
                One-Stop Marketplace for Generative AI
                <br /> &rArr; Responsible | Affordable | Relevant | Easy
              </p>
            </div> */}
            <div className="flex mt-8 lg:mt-4 items-center lg:items-center lg:justify-start justify-center space-x-6 text-primary">
              <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://discord.gg/kPkYbzMvN3"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> Discord </span>
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037 13.9 13.9 0 00-.608 1.248 19.22 19.22 0 00-5.785 0 13.365 13.365 0 00-.617-1.248.077.077 0 00-.079-.037c-1.692.295-3.343.82-4.885 1.515a.064.064 0 00-.029.025C.533 9.473-.32 14.444.099 19.378a.08.08 0 00.031.056 19.982 19.982 0 005.996 3.044.078.078 0 00.084-.028 13.452 13.452 0 001.144-1.87.077.077 0 00-.041-.108 13.123 13.123 0 01-1.872-.903.078.078 0 01-.008-.13c.125-.094.25-.192.371-.291a.075.075 0 01.077-.01c3.927 1.832 8.18 1.832 12.061 0a.075.075 0 01.079.009c.122.1.247.198.372.291a.078.078 0 01-.006.13 12.62 12.62 0 01-1.873.903.077.077 0 00-.04.109c.362.654.765 1.288 1.144 1.87a.078.078 0 00.084.028 19.953 19.953 0 006.001-3.044.08.08 0 00.031-.056c.512-5.308-.883-10.258-4.452-14.984a.067.067 0 00-.03-.025zM8.02 15.331c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419zm7.959 0c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419z" />
                </svg>
              </Link>
              <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://www.threads.com/rentprompts/"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only">Threads</span>
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 512 512"
                  aria-hidden="true"
                >
              <path fillRule="nonzero" d="M342.382 237.037a175.843 175.843 0 00-6.707-3.045c-3.947-72.737-43.692-114.379-110.428-114.805-38.505-.256-72.972 15.445-94.454 48.041l36.702 25.178c15.265-23.159 39.221-28.097 56.864-28.097.203 0 .408 0 .61.003 21.973.139 38.555 6.528 49.287 18.987 7.81 9.071 13.034 21.606 15.62 37.425-19.482-3.312-40.552-4.329-63.077-3.039-63.449 3.656-104.24 40.661-101.5 92.081 1.39 26.083 14.384 48.522 36.586 63.18 18.773 12.391 42.95 18.451 68.078 17.08 33.183-1.819 59.214-14.48 77.376-37.631 13.793-17.579 22.516-40.362 26.368-69.068 15.814 9.543 27.535 22.103 34.007 37.2 11.007 25.665 11.648 67.84-22.764 102.222-30.15 30.121-66.392 43.151-121.164 43.554-60.757-.45-106.707-19.934-136.582-57.914-27.976-35.563-42.434-86.93-42.973-152.675.539-65.745 14.997-117.113 42.973-152.675 29.875-37.979 75.824-57.464 136.581-57.914 61.197.455 107.948 20.033 138.967 58.195 15.21 18.713 26.677 42.248 34.236 69.688l43.011-11.476c-9.163-33.775-23.581-62.881-43.203-87.017C357.031 25.59 298.872.519 223.935 0h-.3C148.851.518 91.343 25.683 52.709 74.794 18.331 118.498.598 179.308.002 255.534l-.002.18.002.18c.596 76.226 18.329 137.037 52.707 180.741 38.634 49.11 96.142 74.277 170.926 74.794h.3c66.487-.462 113.352-17.868 151.96-56.442 50.511-50.463 48.991-113.717 32.342-152.548-11.944-27.847-34.716-50.464-65.855-65.402zm-114.795 107.93c-27.809 1.566-56.7-10.917-58.124-37.652-1.056-19.823 14.108-41.942 59.83-44.577 5.237-.302 10.375-.45 15.422-.45 16.609 0 32.146 1.613 46.272 4.702-5.268 65.798-36.173 76.483-63.4 77.977z"/>
              </svg>
              </Link>
               <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://www.reddit.com/r/RentPrompts/"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only">Reddit</span>
                <svg
                  className="w-7 h-7"
                  fill="currentColor"
                  viewBox="0 0 32 32"
                  aria-hidden="true"
                >
               <path d="M 18.65625 4 C 16.558594 4 15 5.707031 15 7.65625 L 15 11.03125 C 12.242188 11.175781 9.742188 11.90625 7.71875 13.0625 C 6.945313 12.316406 5.914063 12 4.90625 12 C 3.816406 12 2.707031 12.355469 1.9375 13.21875 L 1.9375 13.25 L 1.90625 13.28125 C 1.167969 14.203125 0.867188 15.433594 1.0625 16.65625 C 1.242188 17.777344 1.898438 18.917969 3.03125 19.65625 C 3.023438 19.769531 3 19.882813 3 20 C 3 22.605469 4.574219 24.886719 6.9375 26.46875 C 9.300781 28.050781 12.488281 29 16 29 C 19.511719 29 22.699219 28.050781 25.0625 26.46875 C 27.425781 24.886719 29 22.605469 29 20 C 29 19.882813 28.976563 19.769531 28.96875 19.65625 C 30.101563 18.917969 30.757813 17.777344 30.9375 16.65625 C 31.132813 15.433594 30.832031 14.203125 30.09375 13.28125 L 30.0625 13.25 C 29.292969 12.386719 28.183594 12 27.09375 12 C 26.085938 12 25.054688 12.316406 24.28125 13.0625 C 22.257813 11.90625 19.757813 11.175781 17 11.03125 L 17 7.65625 C 17 6.675781 17.558594 6 18.65625 6 C 19.175781 6 19.820313 6.246094 20.8125 6.59375 C 21.65625 6.890625 22.75 7.21875 24.15625 7.3125 C 24.496094 8.289063 25.414063 9 26.5 9 C 27.875 9 29 7.875 29 6.5 C 29 5.125 27.875 4 26.5 4 C 25.554688 4 24.738281 4.535156 24.3125 5.3125 C 23.113281 5.242188 22.246094 4.992188 21.46875 4.71875 C 20.566406 4.402344 19.734375 4 18.65625 4 Z M 16 13 C 19.152344 13 21.964844 13.867188 23.9375 15.1875 C 25.910156 16.507813 27 18.203125 27 20 C 27 21.796875 25.910156 23.492188 23.9375 24.8125 C 21.964844 26.132813 19.152344 27 16 27 C 12.847656 27 10.035156 26.132813 8.0625 24.8125 C 6.089844 23.492188 5 21.796875 5 20 C 5 18.203125 6.089844 16.507813 8.0625 15.1875 C 10.035156 13.867188 12.847656 13 16 13 Z M 4.90625 14 C 5.285156 14 5.660156 14.09375 5.96875 14.25 C 4.882813 15.160156 4.039063 16.242188 3.53125 17.4375 C 3.277344 17.117188 3.125 16.734375 3.0625 16.34375 C 2.953125 15.671875 3.148438 14.976563 3.46875 14.5625 C 3.472656 14.554688 3.464844 14.539063 3.46875 14.53125 C 3.773438 14.210938 4.3125 14 4.90625 14 Z M 27.09375 14 C 27.6875 14 28.226563 14.210938 28.53125 14.53125 C 28.535156 14.535156 28.527344 14.558594 28.53125 14.5625 C 28.851563 14.976563 29.046875 15.671875 28.9375 16.34375 C 28.875 16.734375 28.722656 17.117188 28.46875 17.4375 C 27.960938 16.242188 27.117188 15.160156 26.03125 14.25 C 26.339844 14.09375 26.714844 14 27.09375 14 Z M 11 16 C 9.894531 16 9 16.894531 9 18 C 9 19.105469 9.894531 20 11 20 C 12.105469 20 13 19.105469 13 18 C 13 16.894531 12.105469 16 11 16 Z M 21 16 C 19.894531 16 19 16.894531 19 18 C 19 19.105469 19.894531 20 21 20 C 22.105469 20 23 19.105469 23 18 C 23 16.894531 22.105469 16 21 16 Z M 21.25 21.53125 C 20.101563 22.597656 18.171875 23.28125 16 23.28125 C 13.828125 23.28125 11.898438 22.589844 10.75 21.65625 C 11.390625 23.390625 13.445313 25 16 25 C 18.554688 25 20.609375 23.398438 21.25 21.53125 Z"></path>
             </svg>
              </Link>
              <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://www.instagram.com/rentprompts/"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> Instagram </span>
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
              {/* <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://x.com/RentPrompts"
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> X </span>
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 396 396"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M301.026 37.125H355.608L236.362 173.415L376.645 358.875H266.805L180.774 246.394L82.335 358.875H27.72L155.265 213.097L20.691 37.125H133.32L211.084 139.936L301.026 37.125ZM281.869 326.205H312.114L116.886 68.079H84.4305L281.869 326.205Z" />
                </svg>
              </Link> */}
              <Link
                className="text-muted-foreground hover:text-secondary-foreground"
                href="https://www.linkedin.com/company/crex-rentprompts" // Add the LinkedIn URL here
                target="_blank"
                rel="noreferrer"
              >
                <span className="sr-only"> LinkedIn </span>
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M12 0C5.373 0 0 5.373 0 12c0 6.627 5.373 12 12 12 6.627 0 12-5.373 12-12 0-6.627-5.373-12-12-12zm-2.708 18H6.5v-7h2.792v7zm-1.396-8.04c-.89 0-1.61-.73-1.61-1.62 0-.89.72-1.62 1.61-1.62.89 0 1.61.73 1.61 1.62 0 .89-.72 1.62-1.61 1.62zm10.396 8.04h-2.792v-3.403c0-.813-.015-1.86-1.134-1.86-1.134 0-1.309.886-1.309 1.803V18h-2.792v-7h2.683v.961h.04c.375-.71 1.292-1.46 2.662-1.46 2.847 0 3.372 1.872 3.372 4.303V18z"
                    clipRule="evenodd"
                  />
                </svg>
              </Link>
            </div>
            {/* <p className="mt-5 text-xs hidden lg:flex text-muted-foreground">
               © {currentYear} CREX RentPrompts Pvt Ltd. All rights reserved.
            </p> */}
          </div>
          {/* justify-items-start on every breakpoint: centring each column by its own width
              made the left edges zig-zag on mobile (wide "AI Apps & Prompts" vs narrow "Create"). */}
          <div className="grid grid-cols-2 justify-items-start sm:grid-cols-3 lg:grid-cols-4 gap-x-6 sm:gap-x-8 gap-y-10 w-full lg:col-span-4 pl-2 sm:pl-0">
            <div>
              <p className="font-medium text-secondary-foreground">
                Create
              </p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/text"
                >
                  Text
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/image"
                >
                  Image
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/video"
                >
                  Video
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/audio"
                >
                  Audio
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/text-arena"
                >
                  Text Arena
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/image-arena"
                >
                  Image Arena
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/all-models"
                >
                  All Models
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate"
                >
                  Explore more
                </Link>
              </nav>
            </div>
            <div>
              <p className="font-medium text-secondary-foreground">
                Image Models
              </p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/image/seedream-5-pro"
                >
                  Seedream-5-Pro
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/image/nano-banana-pro"
                >
                  Nano-Banana-Pro
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/image/nano-banana"
                >
                  Nano-Banana
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/image/gemini-25-flash"
                >
                  Gemini-2.5-Flash
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/image/flux-kontext-max"
                >
                  Flux-Kontext-Max
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/image"
                >
                  Explore more
                </Link>
              </nav>
            </div>
            <div>
              <p className="font-medium text-secondary-foreground">
                Video Models
              </p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/video/seedance-25"
                >
                  Seedance-2.5
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/video/kling-v30-pro"
                >
                  Kling-v3.0-Pro
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/video/gen-45"
                >
                  Gen-4.5
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/video/veo-3-fast"
                >
                  Veo-3-Fast
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/video/wan-2-2-t2v-480p-fast"
                >
                  Wan2.2
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/video"
                >
                  Explore more
                </Link>
              </nav>
            </div>
            <div>
              <p className="font-medium text-secondary-foreground">
                Text Models
              </p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/text/grok-46"
                >
                  Grok-4.6
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/text/kimi-k2-thinking"
                >
                  Kimi-K2-Thinking
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/text/grok-4"
                >
                  Grok-4
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/text?search=GPT-4o"
                >
                  GPT-4o
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/text"
                >
                  Explore more
                </Link>
              </nav>
            </div>
            <div>
              <p className="font-medium text-secondary-foreground">
                Audio Models
              </p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/audio/lyria-35"
                >
                  Lyria-3.5
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/audio/sonilo-v11"
                >
                  Sonilo-v1.1
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/audio/lyria-3-pro-preview"
                >
                  Lyria-3-Pro-Preview
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/audio/tts-15-max"
                >
                  TTS-1.5-Max
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/audio/qwen3-tts"
                >
                  Qwen3-TTS
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/generate/audio"
                >
                  Explore more
                </Link>
              </nav>
            </div>
            <div>
              <p className="font-medium text-secondary-foreground">
                AI Apps &amp; Prompts
              </p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/marketplace?tab=ai-apps"
                >
                  All AI Apps
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/marketplace?tags=LearningAndDevelopment"
                >
                  Best prompts
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/marketplace?category=visualarts"
                >
                  AI Art Apps
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/marketplace?model=veo-3-fast"
                >
                  Veo3 fast
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/marketplace?model=flux-2-pro"
                >
                  Flux 2 pro
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/marketplace?category=social-media"
                >
                  Marketing Agents
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="marketplace?category=Photography"
                >
                  Photography prompts
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/marketplace"
                >
                  Explore more
                </Link>
              </nav>
            </div>
            <div>
              <p className="font-medium text-secondary-foreground">
                Community
              </p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/ai-games"
                >
                  AI Games
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/bounties"
                >
                  Bounties
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/ai-academy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  AI Academy
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/community"
                >
                  Community
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/blog"
                >
                  Blog
                </Link>
              </nav>
            </div>
            <div>
              <p className="font-medium text-secondary-foreground">
                Company
              </p>
              <nav className="flex flex-col mt-4 space-y-2 text-sm text-primary">
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/pricing"
                >
                  Pricing & Plans
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/business"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Business
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/apidocs"
                >
                  API Docs
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/termsandconditions"
                >
                  Terms
                </Link>
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/privacypolicy"
                >
                  Privacy
                </Link>
                <CookiePreferencesLink className="text-muted-foreground hover:text-secondary-foreground transition-colors" />
                <Link
                  prefetch={true}
                  className="text-muted-foreground hover:text-secondary-foreground transition-colors"
                  href="/contact-us#write-to-us"
                >
                  Contact Us
                </Link>
              </nav>
            </div>
          </div>
        </div>
        <div className="pl-0 lg:pl-12 border-border/40 flex flex-col justify-center lg:justify-start gap-4 border-t pt-8 sm:flex-row">
          <p className="text-muted-foreground text-center text-xs">
            ©{currentYear} RentPrompts, LLC. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
