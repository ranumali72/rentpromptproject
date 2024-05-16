"use client"

import {  Newspaper } from 'lucide-react';
import { Trophy } from 'lucide-react';
import { GraduationCap } from 'lucide-react';
import { Award } from 'lucide-react';
import { CandlestickChart } from 'lucide-react';
import { MessagesSquare } from 'lucide-react';
import { ExternalLink } from 'lucide-react';
import { Users } from 'lucide-react';


const links = [
    { name: 'Blog', icon: <Newspaper/>, description: "Exploring blogs with insights, tips, and inspiration.", href: '#' },
    { name: 'Events', icon: <Trophy/>, description: "Join us for virtual and in-person events, hack nights, workshops and more.",  href: '#' },
    { name: 'Academy', icon: <GraduationCap/>, description: "Empowering learners with comprehensive courses and expert guidance to unlock their full potential.", href: '#' },
    { name: 'Bounties', icon: <Award/>, description: "Explore rewarding opportunities and incentives through our diverse array of bounties.", href: '/bounties' },
    { name: 'Resources', icon: <CandlestickChart/>, description: "Access a wealth of valuable resources curated to empower and inspire your journey.", href: '#' },
    { name: 'Discussion', icon: <MessagesSquare/>, description: "Engage, share insights, and connect with a vibrant community of like-minded individuals on our discussion platform.", href: '#' }
  ];

export const ConnectWithPeople = () => {
    return (
        <div className=" pb-16 w-11/12 mx-auto">
          <h2 className="flex justify-start items-center gap-3 mb-10 text-3xl md:text-4xl font-semibold text-white">
            <div>
              <Users size={36} />
            </div>
            <p>Connect With People</p>
          </h2>
          {links.map((link, index) => {
            return (
              <div className="md:w-10/12 mx-auto" key={index}>
                <a
                  href={link.href}
                  className="flex items-start md:items-center justify-between py-4 px-5 text-white hover:bg-[#1e1b4b]"
                >
                  <div className="flex flex-col md:items-center md:flex-row gap-2 md:gap-5">
                    <div className="flex gap-2 items-center text-md w-[130px]">
                      <div>{link.icon}</div>

                      <div className="font-semibold text-xl">{link.name}</div>
                    </div>
                    <div className="text-base text-[#818cf8]">
                      {link.description}
                    </div>
                  </div>
                  <div>
                    <ExternalLink />
                  </div>
                </a>
                <hr className="border-[#818cf8]" />
              </div>
            );
          })}
        </div>
    )
}