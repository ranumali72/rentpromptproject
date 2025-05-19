import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button"; // Assuming you use shadcn/ui or similar

interface CustomDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const CustomDialogWithDash = ({
  isOpen,
  onClose,
  onConfirm,
}: CustomDialogProps) => {
  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed z-50 left-1/2 top-1/2 max-w-lg w-full -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-dash p-6 shadow-lg focus:outline-none">
          <div className="space-y-4 text-base text-gray-300">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Submission Confirmation</h2>
              <Dialog.Close asChild>
                <button className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </Dialog.Close>
            </div>

            <div>
              <p className="font-semibold">Not Editable After Approval:</p>
              <ul className="list-disc pl-6 mt-2">
                <li><p className="font-bold">Bounty Title:</p>The title cannot be changed once approved.</li>
                <li><p className="font-bold">Bounty Description:</p>Content and requirements are locked.</li>
                <li><p className="font-bold">Bounty Type (Use Cases):</p>Selected category cannot be changed.</li>
                <li><p className="font-bold">Uploaded Files:</p>Cannot update or replace assets.</li>
                <li><p className="font-bold">Applicant Limit:</p>Cannot change allowed applicants.</li>
              </ul>
            </div>

            <div>
              <p className="font-semibold">Editable After Approval:</p>
              <ul className="list-disc pl-6 mt-2">
                <li><p className="font-bold">Bounty Joules:</p>Reward amount can be increased.</li>
                <li><p className="font-bold">Completion Date:</p>Deadline can be extended.</li>
                <li><p className="font-bold">Application Deadline:</p>Can extend application date.</li>
              </ul>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button variant="outline" onClick={onClose}>
                Cancel & Review
              </Button>
              <Button
                onClick={() => {
                  onClose();
                  onConfirm();
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Confirm
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
