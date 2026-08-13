"use client";

import { toast } from "sonner";
import ConfirmationModal from "./confirmdelete";
import { useState } from "react";
import { Trash } from "lucide-react";

async function handleDelete(Id: string, collectionName: string) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/${collectionName}/delete/${Id}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    // if (response.ok) {
    //   toast.success(`${collectionName} deleted successfully.`);
    //   // Optionally, you can refresh or update the product list here
    //   window.location.reload(); // Reload the page or re-fetch products
    // } else {
    //   toast.error(`Failed to delete the ${collectionName}. Please try again.`);
    // }

    if (response.ok) {
      return true;
    } else {
      return false;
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
  onClick,
  pageName,
  onDeleteSuccess,
  iconOnly = false,
}: {
  slug: string;
  collectionName: string;
  className?: string;
  onClick?: any;
  pageName?: any;
  onDeleteSuccess?: (id: string) => void;
  iconOnly?: boolean;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const openModal = (e) => {
    setIsModalOpen(true);
    onClick(e);
  };
  const closeModal = () => setIsModalOpen(false);

  const confirmDelete = async (e) => {
    e.stopPropagation();
    setLoading(true);
    // handleDelete(slug, collectionName);

    const success = await handleDelete(slug, collectionName);
    if (success) {
      toast.success(`${collectionName} deleted successfully.`);
      onDeleteSuccess?.(slug); 
    } else {
      toast.error(`Failed to delete the ${collectionName}. Please try again.`);
    }
    closeModal();
    onClick(e);
  };

  return (
    <>
      <button
        onClick={(e) => {
          openModal(e); // Open the modal
        }}
        className={className}
        aria-label={iconOnly ? "Delete" : undefined}
        title={iconOnly ? "Delete" : undefined}
      >
        <Trash className="text-gray-400 h-4 w-4" />
        {!iconOnly && "Delete"}
      </button>

      <ConfirmationModal
        isOpen={isModalOpen}
        onConfirm={confirmDelete}
        onCancel={closeModal}
        loading={loading}
        title="Confirm Deletion"
        message={`Are you sure you want to delete this  ${collectionName?.slice(
          0,
          -1
        )}?`}
      />
    </>
  );
}

export default ActionBtn;
