"use client";

import { Pencil, Trash } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

async function handleDelete(Id: string) {
  try {
    const response = await fetch(`/api/products/${Id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      toast.success("Product deleted successfully.");
      // Optionally, you can refresh or update the product list here
      window.location.reload(); // Reload the page or re-fetch products
    } else {
      toast.error("Failed to delete the product. Please try again.");
    }
  } catch (error) {
    console.error("Error deleting product:", error);
    toast.error("Failed to delete the product. Please try again.");
  }
}

function ActionBtn({ slug }: { slug: string }) {
  return (
    <button
      onClick={() => handleDelete(slug)} // Call handleDelete on click
      // className="text-white h-5 w-5 cursor-pointer"
      className="bg-red-500 hover:bg-red-600 text-white font-medium py-1 px-3 rounded flex items-center justify-center"
    >
      {/* <Trash className="text-white h-5 w-5" /> */}
      Delete
    </button>
  );
}

export default ActionBtn;
