import React, { useState } from "react";
import { TrendingUp, AlignLeft, PlusIcon, Heart, Building2, Computer, HeartPulse, X } from "lucide-react";
import SearchBar from "@/components/ui/searchbar";

const Sidebar = () => {
  const menus = [
    { name: "Trending", id: 1, link: "#", icon: TrendingUp },
    { name: "Latest", id: 2, link: "#", icon: PlusIcon },
    { name: "Most Liked", id: 3, link: "#", icon: Heart },
    { name: "Business", id: 4, link: "#", icon: Building2, margin: true },
    { name: "CS / IT", id: 5, link: "#", icon: Computer },
    { name: "Health", id: 6, link: "#", icon: HeartPulse },
  ];
  const [open, setOpen] = useState(true);

  return (
    <section className="flex">
      <div
        className={`bg-indigo-800 min-h-screen ${
          open ? "w-40" : "w-20"
        } duration-500 text-white hidden sm:block`}
      >
        <div className=" flex hidden space-x-28">
          <AlignLeft
            size={26}
            className="cursor-pointer"
            onClick={() => setOpen(!open)}
          />
          {open && (
            <X
              size={20}
              className="cursor-pointer"
              onClick={() => setOpen(!open)}
            />
          )}
        </div>

        <div className=" flex flex-col gap-4 relative">
        <SearchBar mainheader={false} />
          {menus?.map((menu, i) => (
            <a
              href={menu?.link}
              key={menu.id}
              className={` ${
                menu?.margin && "mt-5"
              } group flex items-center text-lg gap-3.5 p-2 hover:bg-indigo-900 rounded-md`}
            >
              <div>{React.createElement(menu?.icon, { size: "20" })}</div>
              <h2
                style={{
                  transitionDelay: `${i + 3}00ms`,
                }}
                className={`whitespace-pre duration-500 ${
                  !open && "opacity-0 translate-x-28 overflow-hidden"
                }`}
              >
                {menu?.name}
              </h2>
              <h2
                className={`${
                  open && "hidden"
                } absolute left-48 bg-white font-semibold whitespace-pre text-gray-900 rounded-md drop-shadow-lg px-0 py-0 w-0 overflow-hidden group-hover:px-2 group-hover:py-1 group-hover:left-14 group-hover:duration-300 group-hover:w-fit`}
              >
                {menu?.name}
              </h2>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Sidebar;
