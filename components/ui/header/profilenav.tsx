import { ChevronDown, User2Icon } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

const AccountDropdown4: React.FC = () => {
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);

  const trigger = useRef<HTMLButtonElement | null>(null);
  const dropdown = useRef<HTMLDivElement | null>(null);

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!dropdown.current) return;
      if (
        !dropdownOpen ||
        dropdown.current.contains(target as Node) ||
        trigger.current?.contains(target as Node)
      )
        return;
      setDropdownOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  }, [dropdownOpen]);

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!dropdownOpen || keyCode !== 27) return;
      setDropdownOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [dropdownOpen]);

  return (
    <section className="bg-gray-2 dark:bg-dark">
        <div className="flex justify-center items-center relative">
            <button
              ref={trigger}
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="inline-flex  items-center justify-center gap-2 rounded-lg border border-stroke text-base pl-2 font-medium text-dark"
            >
        <span className="sr-only">Open user menu</span>
        <User2Icon className="w-8 h-8 rounded-full"/>
            </button>
            <div
              ref={dropdown}
              onFocus={() => setDropdownOpen(true)}
              onBlur={() => setDropdownOpen(false)}
              className={`absolute right-0 top-full mt-2 w-[240px] divide-y divide-stroke overflow-hidden rounded-lg bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 shadow-lg dark:divide-dark-3 dark:bg-dark-2 ${dropdownOpen ? "block" : "hidden"}`}
            >
              <div className="px-4 py-3">
                  <p className="text-sm font-semibold text-dark dark:text-white">
                    Andrio Miller
                  </p>
                  <p className="text-sm text-body-color dark:text-dark-6">
                    miller@company.com
                  </p>
                </div>
              <div>
                <a
                  href="/profile"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    View profile
                  </span>
                </a>
                <a
                  href="#0"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    My Ai Apps
                  </span>
                </a>
                <a
                  href="#0"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    Keyboard shortcuts
                  </span>
                  <span className="text-xs text-dark-5"> ⌘K </span>
                </a>
              </div>
              <div>
                <a
                  href="/dashboard"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    Dashboard
                  </span>
                </a>
                <a
                  href="#0"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    Menu Item
                  </span>
                </a>
                <a
                  href="#0"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    Invite colleagues
                  </span>
                </a>
              </div>
              <div>
                <a
                  href="#0"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    Changelog
                  </span>
                </a>
                <a
                  href="#0"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    Slack Community
                  </span>
                </a>
                <a
                  href="#0"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    Support
                  </span>
                </a>
                <a
                  href="#0"
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800"
                >
                  <span className="flex items-center gap-2">
                    API
                  </span>
                </a>
              </div>
              <div>
                <button className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-dark hover:bg-gray-50 hover:text-indigo-800">
                  <span className="flex items-center gap-2">
                    Log out
                  </span>
                </button>
              </div>
            </div>
          </div>
    </section>
  );
};

export default AccountDropdown4;
