"use client"
import MultistepForm from "@/components/bountycreate";


export default function CreateBounty() {
  const steps = [
    {
      title: "Step 1: Bounty Details",
      fields: [
        {
          name: "title",
          label: "Bounty Title",
          type: "text",
          placeholder: "Enter Bounty Title",
          required: true,
        },
        {
          name: "requirements",
          label: "Bounty Requirements",
          type: "textarea",
          placeholder: "Enter Requirements",
          required: true,
        },
        {
          name: "completionDate",
          label: "Completion Date",
          type: "date",
          required: true,
        },
      ],
    },
    {
      title: "Step 2: Bounty Info",
      fields: [
        {
          name: "status",
          label: "Bounty Status",
          type: "text",
          placeholder: "Enter Status",
          required: true,
        },
        {
          name: "price",
          label: "Bounty Price",
          type: "number",
          placeholder: "Enter Price",
          required: true,
        },
        {
          name: "relatedTo",
          label: "Related To",
          type: "text",
          placeholder: "Enter Topic",
          required: true,
        },
      ],
    },
    {
      title: "Step 3: Upload & Tags",
      fields: [
        { name: "attachments", label: "Upload Attachments", type: "file" },
        {
          name: "tags",
          label: "Select Tags",
          type: "select",
          options: ["Bug", "Feature", "Improvement"],
        },
      ],
    },
  ];

  const initialValues = {
    title: "",
    requirements: "",
    completionDate: "",
    status: "",
    price: "",
    relatedTo: "",
    attachments: [],
    tags: [],
  };

  const handleFormSubmit = (data: Record<string, any>) => {
    console.log("Submitted Data:", data);
    alert("Bounty created successfully!");
  };

  return (
    <div>
      <MultistepForm
        steps={steps}
        initialValues={initialValues}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}
