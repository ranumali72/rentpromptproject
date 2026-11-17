"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog";
  import { X } from "lucide-react";
  import { useUser } from "@/app/context/UserContext";
  import { toast } from "sonner";
  import { useSearchParams, useRouter } from "next/navigation";

interface BlogDetailButtonsProps {
    userId: string;
    blogId: string;
    status: string;
}

const BlogDetailButtons = ({ userId, blogId,status}:BlogDetailButtonsProps) => {
    // The author's controls need the verified viewer: the backend-checked /meapi
    // profile from UserContext, never the JWT-decoded placeholder shown on first
    // paint (the blog page no longer looks the viewer up on the server).
    const { user: viewer, isUserVerified } = useUser();
    const user = isUserVerified ? viewer : null;
    const searchParams = useSearchParams();
    const router = useRouter();
    const [isDialogOpen, setISDialogOpen] = useState(false);
    const [loading, setLoading] = useState(false);

   async function handleDelete(Id: string, collectionName: string) {
    try {
        setLoading(true);
        
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/delete/${Id}`, {
            method: "DELETE",
            credentials: 'include'
          });
      
          if (response.ok) {
            toast.success(`Blog deleted successfully.`);
            setLoading(false);
            setISDialogOpen(false)
            router.push("/dashboard");
            // Optionally, you can refresh or update the product list here
            // window.location.reload(); // Reload the page or re-fetch products
          } else {
            toast.error(`Failed to delete the blog. Please try again.`);
          }
        } catch (error) {
          console.error(`Error deleting blog:`, error);
          toast.error(`Failed to delete the blog. Please try again.`);
        }
      }
    
  return (
   <div>
      {user && (
        <div className="flex gap-1">
          {/* Show edit button to blog owner regardless of status */}
          {user.id === userId && (
            <Link
              href={`/dashboard/create/blog?Id=${blogId}`}
              onMouseEnter={() => router.prefetch(`/dashboard/create/blog?Id=${blogId}`)}
            >
              <Button
                variant="outline"
                className="flex bg-indigo-700 px-2 hover:bg-white hover:text-indigo-900"
              >
                Edit
              </Button>
            </Link>
          )}
          {/* Show delete button to blog owner only if status is not 'approved' */}
          {user.id === userId && status !== 'approved' && (
            <Dialog open={isDialogOpen} onOpenChange={setISDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="bg-indigo-900 px-2 hover:bg-white hover:text-indigo-900"
                >
                  Delete
                </Button>
              </DialogTrigger>
              <DialogContent>
                <div>
                  <button
                    onClick={() => setISDialogOpen(false)}
                    className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100"
                  >
                    <X size={15} />
                  </button>
                  <h1 className="text-center font-bold py-2 text-sm md:text-2xl">
                    Are you sure you want to delete this blog?
                  </h1>
                  <div className="flex justify-center gap-2 mt-3">
                    <Button
                      onClick={() => setISDialogOpen(false)}
                      variant="outline"
                      className="bg-transparent text-white px-4 py-1 hover:bg-indigo-800"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => handleDelete(blogId, "blogs")}
                      disabled={loading}
                      variant="outline"
                      className="bg-white text-indigo-700 px-4 py-1 hover:bg-indigo-800"
                    >
                      {loading ? "Deleting..." : "Delete"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      )}
    </div>
  );
};

export default BlogDetailButtons;
