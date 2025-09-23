

"use client";

import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import type SwiperType from 'swiper';
import { useEffect, useState } from 'react';
import { Pagination } from 'swiper/modules';
import { formatPrice } from '@/lib/utils';

interface ImageSliderProps {
  urls: string[];
  price?: number;
  label?: any;
  selectedIndex?: number; // New prop for selected image
}

const ImageSlider = ({ urls, price, label, selectedIndex = 0 }: ImageSliderProps) => {
  const [swiper, setSwiper] = useState<null | SwiperType>(null);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  const [slideConfig, setSlideConfig] = useState({
    isBeginning: true,
    isEnd: activeIndex === (urls?.length ?? 0) - 1,
  });

  useEffect(() => {
    swiper?.on('slideChange', ({ activeIndex }) => {
      setActiveIndex(activeIndex);
      setSlideConfig({
        isBeginning: activeIndex === 0,
        isEnd: activeIndex === (urls?.length ?? 0) - 1,
      });
    });
  }, [swiper, urls]);

  // Update swiper when selectedIndex changes
  useEffect(() => {
    if (swiper && selectedIndex !== undefined) {
      swiper.slideTo(selectedIndex);
      setActiveIndex(selectedIndex);
      setSlideConfig({
        isBeginning: selectedIndex === 0,
        isEnd: selectedIndex === (urls?.length ?? 0) - 1,
      });
    }
  }, [swiper, selectedIndex, urls]);

  return (
    <div className='group relative bg-zinc-100 h-full w-full overflow-hidden rounded-t-lg'>
      <p className='absolute top-0 left-0 w-auto px-2 z-20 text-xl bg-gray-100 text-gray-500'>
        {label}
      </p>
      <p className='absolute bottom-0 w-auto px-2 z-20 text-md bg-primary text-primary-foreground'>
        {price && formatPrice(price)}
      </p>

      <Swiper
        pagination={{
          renderBullet: (_, className) => {
            return `<span class="rounded-full transition ${className}"></span>`;
          },
          clickable: true,
        }}
        onSwiper={(swiper) => setSwiper(swiper)}
        spaceBetween={50}
        modules={[Pagination]}
        slidesPerView={1}
        allowTouchMove={true}
        simulateTouch={true}
        grabCursor={true}
        className='h-full w-full'>
        {urls.length > 0  ? <>{urls.map((url, i) => (
          <SwiperSlide key={i} className='-z-10 relative h-full w-full'>
{/*             <img className='-z-10 h-full w-full object-cover object-center' src={url} alt='Product image'/> */}
            <Image
              //loader={( url) => `https://dev.rentprompts.com/${url}`}
              fill
              loading='eager'
              draggable={false}
              className='-z-10 h-full w-full object-contain object-center'
              src={url}
              alt='Product image'
            />
          </SwiperSlide>
        ))}</>
        : <Image
        //loader={( url) => `https://dev.rentprompts.com/${url}`}
        fill
        loading='eager'
        draggable={false}
        className='-z-10 h-full w-full object-contain object-center'
        src={'https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp'}
        alt='Product image'
      />}
      </Swiper>
    </div>
  );
};

export default ImageSlider;
