import { Code,MessageSquare, ImageIcon, Box, Music, VideoIcon } from "lucide-react";

export const MAX_FREE_COUNTS = 5;

export const tools = [
  {
    label: 'Text Generation',
    icon: MessageSquare,
    color: "text-yellow-500",
    bgColor: "bg-yellow-500/10",
    href: '/generate/chatgpt',
    // disc: 'Crafting narratives and ideas through the power of words.'

  },
  {
    label: 'Image Generation',
    icon: ImageIcon,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    href: '/generate/imgen',
    // disc: 'Transforming thoughts into visual masterpieces.'

  },
  {
    label: 'Video Generation',
    icon: VideoIcon,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    href: '/generate/animatediff',
    // disc: 'Bringing stories to life through cinematic sorcery.'

  },
  {
    label: 'Music Generation',
    icon: Music,
    href: '/generate/musicgen',
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    // disc: 'Composing symphonies from the whispers of inspiration.'

  },
  {
    label: '3D Generation',
    icon: Box,
    href: '/generate/shape',
    color: "text-violet-500",
    bgColor: "bg-violet-500/10",
    // disc: 'Shaping worlds with the magic of polygons and pixels.'
  },
];

export const spaces = [
    {
      label: 'Text Generation',
      icon: MessageSquare,
      color: "text-green-700",
      bgColor: "bg-green-700/10",
      href: '/generate/chatgpt',
      // disc: 'Crafting narratives and ideas through the power of words.'
    },
    {
      label: 'Image Generation',
      icon: ImageIcon,
      color: "text-pink-700",
      bgColor: "bg-pink-700/10",
      href: '/generate/imgen',
      // disc: 'Crafting narratives and ideas through the power of words.'

    },
    {
      label: 'Video Generation',
      icon: VideoIcon,
      color: "text-orange-700",
      bgColor: "bg-orange-700/10",
      href: '/generate/animatediff',
      // disc: 'Crafting narratives and ideas through the power of words.'

    },
    {
      label: 'Music Generation',
      icon: Music,
      href: '/generate/musicgen',
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      // disc: 'Crafting narratives and ideas through the power of words.'

    },
    {
      label: '3D Generation',
      icon: Box,
      href: '/generate/shape',
      color: "text-violet-500",
      bgColor: "bg-violet-500/10",
      // disc: 'Crafting narratives and ideas through the power of words.'

    },
  ];


export const Product_Type = [
    {
      label: '3D',
      value: '3D' as const,
      
    },
    {
      label: 'GPT',
      value: 'gpt' as const,
      
    },
    {
      label: 'Image',
      value: 'image' as const,
    },
    {
      label: 'Music',
      value: 'music' as const,
    },
    {
      label: 'Video',
      value: 'video' as const,
    },
  ]  

  export const Model_type = [ 
    {
      label: '3D',
      value: '3D' as const,
      
    },
    {
      label: 'GPT',
      value: 'gpt' as const,
      
    },
    {
      label: 'Image',
      value: 'image' as const,
    },
    {
      label: 'Music',
      value: 'music' as const,
    },
    {
      label: 'Video',
      value: 'video' as const,
    },
  ]  

  export const PRODUCT_CATEGORIES = [
    {
      label: 'All',
      value: 'all' as const,
      featured: [
        {
          name: 'Editor picks',
          href: `#`,
          imageSrc: '/img/1.png',
        },
        {
          name: 'New Arrivals',
          href: '/products?category=ui_kits&sort=desc',
          imageSrc: '/img/2.png',
        },
        {
          name: 'Bestsellers',
          href: '#',
          imageSrc: '/img/3.png',
        },
      ],
    },
    {
      label: 'GPT',
      value: 'gpt' as const,
      featured: [
        {
          name: 'Favorite Picks',
          href: `#`,
          imageSrc: '/img/5.png',
        },
        {
          name: 'New Arrivals',
          href: '/products?category=icons&sort=desc',
          imageSrc: '/img/4.png',
        },
        {
          name: 'Bestselling',
          href: '#',
          imageSrc: '/img/3.png',
        },
      ],
    },
    {
      label: 'Image',
      value: 'image' as const,
      featured: [
        {
          name: 'Favorite Picks',
          href: `#`,
          imageSrc: '/img/1.png',
        },
        {
          name: 'New Arrivals',
          href: '/products?category=icons&sort=desc',
          imageSrc: '/img/3.png',
        },
        {
          name: 'Bestselling',
          href: '#',
          imageSrc: '/img/6.png',
        },
      ],
    },
  ]  

  export const homeImages = [
    {
      img: "/img/prompt1.png",
      prompt:
        "Cube cutout of an isometric living room, isometric 3d render, pastel colors, soft lighting, high detail behance, ray tracing.",
    },
    {
      img: "/img/prompt2.png",
      prompt:
        "a hysteric news reporter, with exaggerated features and a flurry of wild gestures,Their eyes widen comically, comic style.",
    },
    {
      img: "/img/prompt3.png",
      prompt:
        "ultra futuristic minimal design bike Designed by 8k resolution,hyper realistic, detailed render, extremely complex and advanced chassis, natural dirt and debris detail, Teenage Engineering, Stunning details.",
    },
    {
      img: "/img/prompt4.png",
      prompt:
        "A smile arctic fox, illustrate by duncan beedie children book illustration, simple, cute, full colour, minimalist, detailed, vector illustration.",
    },
    {
      img: "/img/prompt5.png",
      prompt:
        "A father and son raccoon playing baseball while celebrating fathers day, life-like.",
    },
    {
      img: "/img/prompt6.png",
      prompt:
        "An imaginative illustration of a software developer exploring a new language. The illustration is vibrant and dynamic, with bold colors and clean lines. The developer is shown with a determined expression.",
    },
    {
      img: "/img/prompt7.png",
      prompt:
        "A 45 year old masculine man with trim beard in futuristic long coat shoots a sleek laser gun at a flying black patrol bot with robotic tentacles inside space port, realistic, futuristic, sci-fi.",
    },
    {
      img: "/img/prompt8.png",
      prompt:
        "1 woman, beautiful, 25 years old, short hair, standing in the rain, studio ghibli style illustration, wide angle.",
    },
    {
      img: "/img/prompt9.png",
      prompt:
        "A small hedgehog holding a piece of watermelon with its tiny paws, taking little bites, eyes closed in delight, cute ink sketch style illustration.",
    },
    {
      img: "/img/prompt10.png",
      prompt:
        "White purple Dragon Cat with wings the wizard, fantasy, anime 90 style, Profile, Steamer Logo.",
    },
    {
      img: "/img/prompt11.png",
      prompt:
        "colorful blue and purple background with An AI robot making connections with photos.",
    },
    {
      img: "/img/prompt12.png",
      prompt: "Indian man blogging and gaming with a background of software architecture in the style of a cartoon.",
  
    }
  ];