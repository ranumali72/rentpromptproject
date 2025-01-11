"use client";

import { Pencil, Trash } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import ConfirmationModal from "./confirmdelete";
import { useState } from "react";

async function handleDelete(Id: string, collectionName: string) {
  try {
    const response = await fetch(`/api/${collectionName}/${Id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      toast.success(`${collectionName} deleted successfully.`);
      // Optionally, you can refresh or update the product list here
      window.location.reload(); // Reload the page or re-fetch products
    } else {
      toast.error(`Failed to delete the ${collectionName}. Please try again.`);
    }
  } catch (error) {
    console.error(`Error deleting ${collectionName}:`, error);
    toast.error(`Failed to delete the ${collectionName}. Please try again.`);
  }
}

function ActionBtn({
  slug,
  collectionName,
  className,
}: {
  slug: string;
  collectionName: string;
  className?: string;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const confirmDelete = () => {
    handleDelete(slug, collectionName);
    closeModal();
  };

  // console.log("isModalOpen", isModalOpen);
  return (
    <>
      <button onClick={openModal} className={className}>
        Delete
      </button>

      <ConfirmationModal
        isOpen={isModalOpen}
        onConfirm={confirmDelete}
        onCancel={closeModal}
        title="Confirm Deletion"
        message={`Are you sure you want to delete this ${collectionName}?`}
      />
    </>
  );
}

export default ActionBtn;
