import { PlusCircle } from "lucide-react";
import Link from "next/link";
import React from "react";

function CreateNew({ messg, link, moduleName }) {
  return (
    <div className="container my-5 px-4 flex flex-col items-center justify-center gap-4 p-6 border-2 border-dotted border-gray-400 rounded-lg bg-black/[0.2] whitespace-nowrap">
      <p className="text-base text-gray-300 text-center break-word">{messg}</p>
      <Link prefetch={true}
        href={`/dashboard/${link}`} // Adjust this URL to your "create new blog" page
        className="flex items-center gap-2 text-white bg-primary text-primary-foreground hover:bg-primary/80 px-4 py-2 rounded-lg"
      >
        <PlusCircle className="w-5 h-5" />
        Create New {moduleName}
      </Link>
    </div>
  );
}

export default CreateNew;
