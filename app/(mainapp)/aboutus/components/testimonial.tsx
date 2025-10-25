'use client';

import { useEffect, useRef } from 'react';

interface Client {
  name: string;
  logoUrl: string;
}

const clients: Client[] = [
  {
    name: 'Alphanexis LLC',
    logoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/alphanexis_logo.jpg`,
  },
  {
    name: 'Popm Consulting',
    logoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/Popm%20new%20Logo-04.png`,
  },
  {
    name: 'Truly Digitally LLP',
    logoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/d7080b7a-b80d-4fd4-9223-a44a11033abd.png`,
  },
  {
    name: 'Quantic Cloud Technologies',
    logoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/1630604292031.jpg`,
  },
  {
    name: 'Adwallz Outdoor Advertising',
    logoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/cropped-adwallz-logo-99x66.png`,
  },
  {
    name: 'Learning Curve Technologies',
    logoUrl: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/learning_curve_technologies_cover.jpeg.jpg`,
  },
];

const AboutUsClients = () => {
  const marqueeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!marqueeRef.current) return;

    const marquee = marqueeRef.current;
    const marqueeContent = marquee.firstElementChild as HTMLDivElement;

    if (!marqueeContent) return;

    marqueeContent.innerHTML = '';

    // Create enough copies for seamless infinite scroll
    const clientsMultiplied = [...clients, ...clients, ...clients, ...clients];

    clientsMultiplied.forEach((client) => {
      const item = document.createElement('div');
      item.className = 'flex-shrink-0 px-6 flex items-center justify-center';

      const isLearningCurve = client.name === 'Learning Curve Technologies';

      item.innerHTML = `
        <div class="flex flex-col items-center justify-center w-[200px]">
          <div class="w-24 h-24 rounded-full bg-primary-foreground flex items-center justify-center p-1 mb-4 relative overflow-hidden border-2 border-border/80 hover:border-border transition-all">
            <div class="absolute inset-0 flex items-center justify-center p-0 bg-background">
              <img
                src="${client.logoUrl}"
                alt="${client.name}"
                class="w-full h-full ${isLearningCurve ? 'object-contain scale-110' : 'object-contain'}"
                style="
                  filter: drop-shadow(0 0 4px rgba(0,0,0,0.1));
                  ${isLearningCurve ? 'transform: scale(1.1);' : ''}
                "
                onload="
                  if(${isLearningCurve ? 'true' : 'false'}) {
                    this.style.padding = '0';
                    this.style.objectFit = 'contain';
                    this.style.transform = 'scale(1.1)';
                  } else {
                    this.parentElement.style.padding = this.naturalWidth > this.naturalHeight ? '0 15%' : this.naturalHeight > this.naturalWidth ? '15% 0' : '0';
                  }
                "
              />
            </div>
          </div>
          <span class="text-muted-foreground text-center font-medium">${client.name}</span>
        </div>
      `;
      marqueeContent.appendChild(item);
    });

    // Animation variables
    let animationFrameId: number;
    let currentTranslateX = 0;
    const animationSpeed = 0.8; // Pixels per frame
    let isAnimating = true;
    let isPaused = false;

    // Calculate dimensions after content is loaded
    const initializeAnimation = () => {
      const contentWidth = marqueeContent.scrollWidth;
      const singleSetWidth = contentWidth / 4; // We have 4 copies

      // Use transform instead of scrollLeft for better performance
      const animate = () => {
        if (!isAnimating || isPaused) {
          animationFrameId = requestAnimationFrame(animate);
          return;
        }

        currentTranslateX -= animationSpeed;

        // Reset position seamlessly when we've moved one complete set
        if (Math.abs(currentTranslateX) >= singleSetWidth) {
          currentTranslateX = 0;
        }

        // Apply transform for hardware acceleration
        marqueeContent.style.transform = `translateX(${currentTranslateX}px)`;
        marqueeContent.style.willChange = 'transform';

        animationFrameId = requestAnimationFrame(animate);
      };

      // Start the animation
      animationFrameId = requestAnimationFrame(animate);
    };

    // Initialize after a short delay to ensure content is rendered
    const initTimeout = setTimeout(initializeAnimation, 150);

    // Pause/resume on hover
    const handleMouseEnter = () => {
      isPaused = true;
    };

    const handleMouseLeave = () => {
      isPaused = false;
    };

    // Pause when tab is not visible (performance optimization)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        isAnimating = false;
      } else {
        isAnimating = true;
      }
    };

    // Add event listeners
    marquee.addEventListener('mouseenter', handleMouseEnter);
    marquee.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup function
    return () => {
      clearTimeout(initTimeout);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      marquee.removeEventListener('mouseenter', handleMouseEnter);
      marquee.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      // Reset styles
      if (marqueeContent) {
        marqueeContent.style.transform = '';
        marqueeContent.style.willChange = '';
      }
    };
  }, []);

  return (
    <div className="min-w-screen flex flex-col gap-y-20 items-center justify-center py-8 mb-10">
          <div className="text-center mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-secondary-foreground pb-2">
              Our Happy Clients, Partners, and Communities
            </h2>
          </div>

          <div
            ref={marqueeRef}
            className="w-full overflow-hidden relative py-6"
            style={{
              maskImage: 'linear-gradient(90deg, transparent 0%, black 20px, black calc(100% - 20px), transparent 100%)',
              WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, black 20px, black calc(100% - 20px), transparent 100%)',
            }}
          >
            <div
              className="flex w-max items-center"
              style={{
                backfaceVisibility: 'hidden',
                perspective: '1000px',
                transform: 'translateZ(0)', // Force hardware acceleration
              }}
            >
            </div>
          </div>
      </div>
  );
};

export default AboutUsClients;