'use client';
import Image from 'next/image';
import { ProgressSlider, SliderBtn, SliderBtnGroup, SliderContent, SliderWrapper } from '../ui/progress-slider';
import { FeatureWidget } from './featuredWiget';
import { Icons } from '../Icons';
import { Heading } from '../ui/typography';

const items = [
  {
    img:`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/aiapp_updated.webp`,
    title: 'AI Apps',
    desc: 'Create, share, and monetize AI apps in seconds.',
    sliderName: 'Aiapp',
  },
  {
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/marketplace_updated.webp`,
    title: 'Marketplace',
    desc: 'Discover, buy, and sell AI prompts for all your needs.',
    sliderName: 'Marketplace',
  },
  {
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/GENERATE_UPDATED.webp`,
    title: 'Generate',
    desc: 'Access leading models to effortlessly create text, images, audio, and videos in one place.',
    sliderName: 'Generate',
  },
  {
    img: `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/bounty 2.webp`,
    title: 'Bounty',
    sliderName: 'Bounty',
    desc: 'Collaborate with AI engineers and bring your use cases to life.',
  },
];
export default function Slider() {
  return (
    <>
      <ProgressSlider vertical={false} activeSlider='bridge flex justify-center items-center'>
        <SliderContent className='flex px-2 justify-center items-center'>
          {items.map((item, index) => (
            <SliderWrapper key={index} value={item?.sliderName}>
              <Image
                className=' rounded-t-xl px-2 pb-0 pt-4 xl:h-[640px] w-auto bg-black/[0.3] transition-all duration-300 ease-in-out hover:-translate-y-1 rounded-md outline outline-8 outline-[#1C1B1A]/25 object-bottom object-scale-down'
                src={item.img}
                width={1900}
                height={1080}
                alt={item.desc}
                priority={true}
              />
            </SliderWrapper>
          ))}
        </SliderContent>
        <SliderBtnGroup className='relative h-fit text-white bg-black/40 backdrop-blur-md overflow-hidden grid grid-cols-2 md:grid-cols-4 rounded-md border border-white/10'>
          {items.map((item, index) => (
            <SliderBtn
              key={index}
              value={item?.sliderName}
              className='text-left p-2 md:p-3 border-r border-white/10'
              progressBarClass='bg-dash-foreground h-full'
            >
              <Heading
                level={6}
                variant="default"
                className='relative px-3 py-1 rounded-full w-fit bg-gradient-to-r from-amber-500 to-pink-500 text-white mb-1.5 text-xs md:text-sm font-semibold tracking-wide'
              >
                {item.title}
              </Heading>
              <p className='text-xs md:text-sm font-normal text-gray-300 line-clamp-1 md:line-clamp-2 leading-relaxed'>{item.desc}</p>
            </SliderBtn>
          ))}
        </SliderBtnGroup>
      </ProgressSlider>
    </>
  );
}