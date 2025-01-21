'use client';
import Image from 'next/image';
import { ProgressSlider, SliderBtn, SliderBtnGroup, SliderContent, SliderWrapper } from '../ui/progress-slider';
import { FeatureWidget } from './featuredWiget';
import { Icons } from '../Icons';

const items = [
  {
    img: "./explore.png",
    title: 'Marketplace',
    desc: 'Browse top quality, AI Apps and Assets',
    sliderName: 'Marketplace',
  },
  {
    img: "./generate.png",
    title: 'Generate',
    desc: 'A new way to generate Assets, encourages rapid experimentation, fast-feedbacks, and easy comparison of models.',
    sliderName: 'Generate',
  },
  {
    img:"./aiapp.png",
    title: 'AI App',
    desc: 'Create, share and Earn',
    sliderName: 'Aiapp',
  },
  {
    img: "./bounty.png",
    title: 'Bounty',
    sliderName: 'Bounty',
    desc: 'Imagine a place where you describe your problem and get a tailor solution built for you',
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
              />
            </SliderWrapper>
          ))}
        </SliderContent>
        <SliderBtnGroup className='relative h-fit text-white bg-black/40 backdrop-blur-md overflow-hidden grid grid-cols-2 md:grid-cols-4 rounded-md'>
          {items.map((item, index) => (
            <SliderBtn
              key={index}
              value={item?.sliderName}
              className='text-left p-3 border-r'
              progressBarClass='bg-dash-foreground h-full'
            >
              <h2 className='relative px-4 rounded-full w-fit bg-gradient-to-r from-amber-500 to-pink-500 text-white mb-2'>
                {item.title}
              </h2>
              <p className='text-sm font-medium line-clamp-1 md:line-clamp-2'>{item.desc}</p>
            </SliderBtn>
          ))}
        </SliderBtnGroup>
      </ProgressSlider>
    </>
  );
}