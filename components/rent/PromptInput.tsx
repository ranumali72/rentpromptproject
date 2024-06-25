// PromptInputComponent.tsx
"use client";

import { ChangeEvent, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { History, Info } from "lucide-react";

interface Rapp {
    id: string;
    price: number;
  }
  
  interface Props {
    rapp: Rapp;
  }

const PromptInput = ({ rapp }: Props) => {
  const [inputValue, setInputValue] = useState("");

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
  };
  console.log(inputValue);

  const handleButtonClick = async () => {
    try {
      const response = await fetch("/api/send-payload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input: inputValue, rappId: rapp.id }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();
      console.log(data);
      console.log("Payload sent successfully:", data);
    } catch (error) {
      console.error("Error sending payload:", error);
    }
  };

  return (
    <div className="bg-indigo-800 border-2 border-indigo-600 text-white px-6 py-4 rounded-lg shadow-lg max-w-md mx-auto">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-bold">Try this Prompt</h2>
        <div className="flex space-x-2">
          <History className="text-white" />
          <Info className="text-white" />
        </div>
      </div>
      <p className="mb-2">Choose a theme related to vision</p>
      <Input
        type="text"
        id="promptInput"
        className="w-full p-2 bg-indigo-600 rounded-lg"
        placeholder="Enter keyword"
        value={inputValue}
        onChange={handleInputChange}
      /><p className="mb-2">Choose a theme related to vision</p>
      <Input
        type="text"
        id="promptInput"
        className="w-full p-2 bg-indigo-600 rounded-lg"
        placeholder="Enter keyword"
        value={inputValue}
        onChange={handleInputChange}
      /><p className="mb-2">Choose a theme related to vision</p>
      <Input
        type="text"
        id="promptInput"
        className="w-full p-2 bg-indigo-600 rounded-lg"
        placeholder="Enter keyword"
        value={inputValue}
        onChange={handleInputChange}
      />
      <div>
      <div className="flex justify-center items-center">
        <Button
          className="bg-gradient-to-br from-indigo-600 to-indigo-700 text-white p-3 rounded mt-4 flex items-center focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none"
          variant="secondary"
          onClick={handleButtonClick}
        >
          Run Now for ₹ {rapp.price}
        </Button>
      </div>
        <div className="flex justify-center items-center mt-4">
          <Image
            width="500"
            height="500"
            src="/img/prompt9.png"
            alt="coins"
          />
        </div>
      </div>
      
    </div>
  );
};

export default PromptInput;
