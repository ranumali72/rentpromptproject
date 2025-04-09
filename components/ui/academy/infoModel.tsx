import { useState } from "react";
import { Input } from "../input";
import { Button } from "../button";
import { Textarea } from "../textarea";

interface InfoModalProps {
  title: string;
  fields: string[];
  onClose: () => void;
}

export function InfoModal({ title, fields, onClose }: InfoModalProps) {
  const [formData, setFormData] = useState<{ [key: string]: string }>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error on change
    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const validate = () => {
    let valid = true;
    const newErrors: { [key: string]: string } = {};

    if (fields.includes("email") && "email" in formData) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData["email"])) {
        newErrors["email"] = "Invalid email address";
        valid = false;
      }
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return; // stops if email is invalid
    
    console.log("Form Submitted:", formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
      <div className="bg-indigo-700 p-6 rounded-lg w-full max-w-md space-y-4 max-md:mx-4">
        <h2 className="text-xl font-bold text-white">{title}</h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {fields.map((field) => (
            <div key={field} className="flex flex-col">
              <label htmlFor={field} className="text-sm font-medium text-white">
                {field}
              </label>

              {field.toLowerCase() === "query" ? (
                <textarea
                  id={field}
                  value={formData[field] || ""}
                  onChange={(e) => handleChange(field, e.target.value)}
                  className="p-2 bg-indigo-600 text-white rounded max-h-96 outline-none ring-[2px]  ring-muted-foreground"
                />
              ) : (
                <Input
                  id={field}
                  type={field.toLowerCase() === "email" ? "email" : "text"}
                  value={formData[field] || ""}
                  onChange={(e) => handleChange(field, e.target.value)}
                  className="p-2 bg-indigo-600 text-white"
                />
              )}
              {errors[field] && (
                <span className="text-red-300 text-sm mt-1">{errors[field]}</span>
              )}
            </div>
          ))}
          <div className="flex justify-end gap-2">
            <Button
              variant="red"
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
            >
              Cancel
            </Button>
            <Button
              variant="blue"
              type="submit"
              className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Submit
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
