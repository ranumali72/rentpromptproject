import { Code,MessageSquare, ImageIcon, Box, Music, VideoIcon } from "lucide-react";

export const MAX_FREE_COUNTS = 5;

export const tools = [
  {
    label: '3D Generation',
    icon: Box,
    href: '/generate/shape',
    color: "text-violet-500",
    bgColor: "bg-violet-500/10",
  },
  {
    label: 'Music Generation',
    icon: Music,
    href: '/generate/musicgen',
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
  },
  {
    label: 'Image Generation',
    icon: ImageIcon,
    color: "text-pink-700",
    bgColor: "bg-pink-700/10",
    href: '/generate/imgen',
  },
  {
    label: 'Video Generation',
    icon: VideoIcon,
    color: "text-orange-700",
    bgColor: "bg-orange-700/10",
    href: '/generate/animatediff',
  },
  {
    label: 'Chat Bots',
    icon: MessageSquare,
    color: "text-green-700",
    bgColor: "bg-green-700/10",
    href: '/generate/chatgpt',
  },
];

export const spaces = [
    {
      label: '3D Generation',
      icon: Box,
      href: '/generate/shape',
      color: "text-violet-500",
      bgColor: "bg-violet-500/10",
    },
    {
      label: 'Music Generation',
      icon: Music,
      href: '/generate/musicgen',
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
    },
    {
      label: 'Image Generation',
      icon: ImageIcon,
      color: "text-pink-700",
      bgColor: "bg-pink-700/10",
      href: '/generate/imgen',
    },
    {
      label: 'Video Generation',
      icon: VideoIcon,
      color: "text-orange-700",
      bgColor: "bg-orange-700/10",
      href: '/generate/animatediff',
    },
    {
      label: 'Chat Bots',
      icon: MessageSquare,
      color: "text-green-700",
      bgColor: "bg-green-700/10",
      href: '/generate/chatgpt',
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
    {
      label: 'Chatbots',
      value: 'chatbots' as const,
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