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