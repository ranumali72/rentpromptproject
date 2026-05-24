'use client';
import React, { useState, useEffect } from "react";
import Image from "next/image";
import WorkshopQueryModal from "./WorkshopQueryModal";
import WorkshopFreebieModal from "./WorkshopFreebieModal";
import { ArrowRight } from "lucide-react";

interface MoreWorkshopsProps {
  currentWorkshopId?: string;
  workshopTitle?: string;
  giftUrl?: string;
  limit?: number;
  workshop?: any;
}

const MoreWorkshops: React.FC<MoreWorkshopsProps> = ({
  currentWorkshopId,
  workshopTitle = "Workshop",
  giftUrl,
  workshop,
}) => {
  const [isQueryModalOpen, setIsQueryModalOpen] = useState(false);
  const [isFreebieModalOpen, setIsFreebieModalOpen] = useState(false);
  const [productData, setProductData] = useState<{ name: string; imageUrl: string } | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!giftUrl) return;
      
      try {
        const cleanUrl = giftUrl.replace(/\/$/, "");
        const parts = cleanUrl.split('/');
        const slug = parts[parts.length - 1];
        
        if (!slug) return;

        const serverUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || '';
        const apiUrl = giftUrl.startsWith('http') && serverUrl
          ? `${serverUrl}/api/products/productbyslug/${slug}`
          : `/api/products/productbyslug/${slug}`;

        const res = await fetch(apiUrl);
        const data = await res.json();
        
        if (data.success && data.data) {
          const product = data.data;
          const imageUrl = product.images?.[0]?.url || product.meta?.image?.url || '';
          setProductData({
            name: product.name,
            imageUrl: imageUrl
          });
        }
      } catch (err) {
        console.error('Gift Reveal: Error fetching gift product:', err);
      }
    };

    fetchProduct();
  }, [giftUrl]);

  const bonusDescription = workshop?.giftDescription;

  // Only show gift section if giftUrl is set in Payload
  if (!giftUrl) return null;

  return (
    <section className="relative z-10 w-full bg-transparent py-8 sm:py-12 md:py-16 pb-8 sm:pb-10 md:pb-12 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center w-full bg-transparent  overflow-hidden">
          <div className="w-full flex flex-col items-start sm:items-center mb-6 md:mb-8 space-y-4">
            <p className="heading-2 mb-2 text-secondary-foreground">
              🎁 Enroll Bonus· Free With Registration 
            </p>
            {/* <h2 className="text-[31px] md:text-[43px] lg:text-[67px] font-black text-white tracking-tight leading-tight text-center">
              🎁 Enroll Bonus · <span className="text-secondary-foreground">Free With Registration </span>
            </h2> */}
            <div className="w-full max-w-4xl flex flex-col items-start sm:items-center gap-2 animate-fade-in-up">
              {/* <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-secondary-foreground to-transparent mx-auto rounded-full" /> */}
              {bonusDescription && (
                <p className="text-white/40 text-base md:text-xl font-medium px-4 sm:text-center tracking-wide text-left">
                  {bonusDescription}
                </p>
              )}
            </div>
          </div>

          <div className="relative group perspective-1000 mb-12">
            <div className="gift-container group-hover:scale-105 transition-transform duration-700">
              <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
                <div className="absolute inset-0 bg-white/10 blur-[40px] rounded-full animate-pulse" />
                
                {productData?.imageUrl && (
                  <div className="absolute z-40 w-24 h-24 md:w-32 md:h-32 opacity-0 scale-50 translate-y-10 group-hover:opacity-100 group-hover:scale-100 group-hover:-translate-y-20 transition-all duration-700 cubic-bezier(0.34, 1.56, 0.64, 1) pointer-events-none origin-bottom">
                    <div className="relative w-full h-full rounded-2xl overflow-hidden border-2 border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.3)] bg-black/50">
                      <Image 
                        src={productData.imageUrl} 
                        alt={productData.name}
                        width={128}
                        height={128}
                        className="w-full h-full object-cover opacity-90"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/90 backdrop-blur-md px-2 py-1.5 border-t border-white/10 min-h-[36px] flex items-center justify-center">
                        <p className="text-[10px] font-black text-white text-center leading-tight">
                          {productData.name} <span className="text-accent underline ml-1 text-[8px] uppercase">GIFT</span>
                        </p>
                      </div>
                    </div>
                    <div className="absolute -inset-4 bg-white/20 blur-2xl rounded-full -z-10 animate-pulse" />
                  </div>
                )}

                <svg className="relative z-30 w-full h-full drop-shadow-[0_20px_50px_rgba(139,92,246,0.3)]" viewBox="0 0 200 200">
                  <defs>
                    <linearGradient id="boxGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#4c1d95" />
                    </linearGradient>
                    <linearGradient id="lidGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#a78bfa" />
                      <stop offset="100%" stopColor="#5b21b6" />
                    </linearGradient>
                    <linearGradient id="ribbonGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fde047" />
                      <stop offset="50%" stopColor="#eab308" />
                      <stop offset="100%" stopColor="#a16207" />
                    </linearGradient>
                  </defs>
                  
                  {/* Gift Body */}
                  <rect x="50" y="80" width="100" height="90" rx="4" fill="url(#boxGradient)" className="gift-body" />
                  {/* Vertical Ribbon Body */}
                  <rect x="90" y="80" width="20" height="90" fill="url(#ribbonGradient)" />
                  {/* Shadow under Lid */}
                  <rect x="50" y="90" width="100" height="5" fill="#000000" fillOpacity="0.2" />

                  {/* Lid Group */}
                  <g className="gift-lid-group">
                    <rect x="45" y="65" width="110" height="25" rx="4" fill="url(#lidGradient)" className="gift-lid" />
                    <rect x="90" y="65" width="20" height="25" fill="url(#ribbonGradient)" />
                  </g>

                  {/* Ribbon Bow */}
                  <path d="M100 65 C80 35 55 45 65 65 L100 65 Z" fill="url(#ribbonGradient)" stroke="#854d0e" strokeWidth="1.5" strokeOpacity="0.6" className="bow-left" />
                  <path d="M100 65 C120 35 145 45 135 65 L100 65 Z" fill="url(#ribbonGradient)" stroke="#854d0e" strokeWidth="1.5" strokeOpacity="0.6" className="bow-right" />
                  {/* Bow Center Knot */}
                  <circle cx="100" cy="65" r="8" fill="url(#ribbonGradient)" stroke="#854d0e" strokeWidth="1" />
                </svg>

                <div className="absolute z-40 inset-0 overflow-visible pointer-events-none">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className={`sparkle sparkle-${i}`} />
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 opacity-80 group-hover:opacity-0 animate-pulse transition-opacity duration-1000 whitespace-nowrap pointer-events-none">
              <span className="text-white font-bold uppercase tracking-widest text-[10px] bg-white/10 px-3 py-1 rounded-full border border-white/20">Hover to Reveal Gift</span>
            </div>
          </div>

          <div className="text-center space-y-8 animate-fade-in-up">
            {giftUrl ? (
              <button
                onClick={() => setIsFreebieModalOpen(true)}
                className="group relative inline-flex items-center justify-center gap-3 px-10 py-5 !bg-white !text-black rounded-full text-base font-black uppercase tracking-widest overflow-hidden transition-all duration-300 hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:shadow-[0_0_50px_rgba(255,255,255,0.4)]"
                style={{ backgroundColor: '#ffffff', color: '#000000' }}
              >
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-black/10 to-transparent -translate-x-full group-hover:animate-shimmer z-0" />
                <span className="relative flex items-center gap-2 z-10">
                  <svg className="w-5 h-5 text-yellow-500 animate-[pulse_1.5s_ease-in-out_infinite] drop-shadow-[0_0_8px_rgba(234,179,8,0.8)]" fill="currentColor" stroke="none" viewBox="0 0 24 24">
                    <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Claim Your Free Gift
                </span>
              </button>
            ) : (
              <div className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl">
                <p className="text-white/40 font-bold uppercase tracking-widest text-sm italic">Gift will be revealed soon</p>
              </div>
            )}
            
            <div className="mt-20 flex flex-col items-center gap-6">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* <a
                  href="/ai-academy#workshops"
                  className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-all text-sm sm:text-base font-semibold"
                >
                  Browse Workshops
                </a> */}
                
                <button
                  onClick={() => setIsQueryModalOpen(true)}
                  className="text-white/40 hover:text-white transition-all flex items-center gap-2 text-sm sm:text-base font-medium group"
                >
                  <span>Any Query</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
              {/* <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent max-w-2xl" /> */}
            </div>
            </div>
         </div>
          </div>

      <WorkshopQueryModal
        isOpen={isQueryModalOpen}
        onClose={() => setIsQueryModalOpen(false)}
        workshop={{
          id: currentWorkshopId || "general",
          title: workshopTitle
        }}
      />

      <WorkshopFreebieModal
        isOpen={isFreebieModalOpen}
        onClose={() => setIsFreebieModalOpen(false)}
        workshop={{
          id: currentWorkshopId || "",
          title: workshopTitle,
        }}
      />

      <style jsx>{`
        .gift-container {
          animation: float-gift 6s ease-in-out infinite;
        }

        @keyframes float-gift {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
        }

        .gift-lid-group {
          transition: transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          transform-origin: 50px 80px;
        }

        .perspective-1000:hover .gift-lid-group {
          transform: translateY(-40px) rotate(-15deg) scale(0.9);
        }

        .sparkle {
          position: absolute;
          width: 4px;
          height: 4px;
          background: #FFFFFF;
          border-radius: 50%;
          box-shadow: 0 0 10px #FFFFFF;
          opacity: 0;
        }

        .perspective-1000:hover .sparkle {
          animation: sparkle-anim 2s infinite;
        }

        .sparkle-0 { top: 20%; left: 20%; animation-delay: 0s; }
        .sparkle-1 { top: 40%; right: 10%; animation-delay: 0.3s; }
        .sparkle-2 { bottom: 30%; left: 15%; animation-delay: 0.7s; }
        .sparkle-3 { top: 10%; right: 30%; animation-delay: 1.1s; }
        .sparkle-4 { bottom: 10%; right: 20%; animation-delay: 1.5s; }
        .sparkle-5 { top: 50%; left: 40%; animation-delay: 1.9s; }

        @keyframes sparkle-anim {
          0% { transform: scale(0) rotate(0deg); opacity: 0; }
          50% { transform: scale(1.5) rotate(180deg); opacity: 1; }
          100% { transform: scale(0) rotate(360deg); opacity: 0; }
        }

        .animate-fade-in-up {
          animation: fadeInUp 1s ease-out forwards;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
};

export default MoreWorkshops;
