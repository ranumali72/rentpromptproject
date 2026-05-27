"use client"

import React, { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Check, Copy } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { toast } from 'sonner'
import Loader from "@/components/Loader";
import { CodeBlock, dracula } from "react-code-blocks";
import { useUser } from '@/app/context/UserContext';

const modelsData = [
  // Text Models
  {
    name: "gpt-5.2",
    type: "Text Model",
    task: "Advanced Reasoning",
    description: "Next-gen reasoning and coding capabilities.",
    input: "Text, Image",
    output: "Text",
    cost: "1.7",
    unit: "/ 1k tokens"
  },
  {
    name: "grok-4",
    type: "Text Model",
    task: "Sarcastic Chat",
    description: "Witty, rebellious, and smart conversationalist.",
    input: "Text",
    output: "Text",
    cost: "2.31",
    unit: "/ 1k tokens"
  },
  {
    name: "gpt-4o",
    type: "Text Model",
    task: "Smart Chat / Code",
    description: "The smartest AI. Best for complex logic, coding, and writing.",
    input: "Text, Image",
    output: "Text",
    cost: "1.16",
    unit: "/ 1k tokens"
  },
  {
    name: "LLAMA3.3-70B",
    type: "Text Model",
    task: "Fast Chat",
    description: "Very fast and efficient open-source model.",
    input: "Text",
    output: "Text",
    cost: "0.31",
    unit: "/ 1k tokens"
  },
  // Image Models
  {
    name: "nano-banana-pro",
    type: "Image Model",
    task: "Creative Generation",
    description: "High-speed creative image generation.",
    input: "Text, Image",
    output: "Image",
    cost: "12.6",
    unit: " per image"
  },
  {
    name: "flux-2-pro",
    type: "Image Model",
    task: "Pro Image Gen",
    description: "Professional grade realistic images.",
    input: "Text, Image",
    output: "Image",
    cost: "3.61",
    unit: " per image"
  },
  {
    name: "gpt-image-1",
    type: "Image Model",
    task: "High-Fidelity Gen",
    description: "High-fidelity semantic image generation.",
    input: "Text, Image",
    output: "Image",
    cost: "10.79",
    unit: " per image"
  }
]

const codeExamples = {
  python: {
    label: "Python",
    language: "python",
    code: `import requests
import json

url = "${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'https://payload.rentprompts.com'}/api/v1/run"
api_key = "YOUR_API_KEY_HERE"

# Example: Chat with GPT-4o
payload = {
    "model": "gpt-4o",
    "prompt": "Write a short poem about coding.",
    "settings": {
        "temperature": 0.7,
        "max_tokens": 100
    }
}

headers = {
    "Content-Type": "application/json",
    "Authorization": f"users API-Key {api_key}"
}

response = requests.post(url, headers=headers, json=payload)
print(response.json())`
  },
  javascript: {
    label: "JavaScript",
    language: "javascript",
    code: `const url = "${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'https://payload.rentprompts.com'}/api/v1/run";
const apiKey = "YOUR_API_KEY_HERE";

async function runAI() {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": \`users API-Key \${apiKey}\`
    },
    body: JSON.stringify({
      model: "gpt-4o",
      prompt: "Explain quantum physics like I'm 5.",
      settings: {
        temperature: 0.7
      }
    })
  });

  const data = await response.json();
  console.log(data);
}

runAI();`
  },
  java: {
    label: "Java",
    language: "java",
    code: `import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class Main {
    public static void main(String[] args) throws Exception {
        String url = "${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'https://payload.rentprompts.com'}/api/v1/run";
        String apiKey = "YOUR_API_KEY_HERE";
        
        // JSON Body
        String jsonInputString = "{"
                + "\\"model\\": \\"gpt-4o\\","
                + "\\"prompt\\": \\"Hello Java!\\","
                + "\\"settings\\": { \\"temperature\\": 0.7 }"
                + "}";

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .header("Authorization", "users API-Key " + apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(jsonInputString))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println(response.body());
    }
}`
  },
  curl: {
    label: "cURL",
    language: "bash",
    code: `curl -X POST "${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'https://payload.rentprompts.com'}/api/v1/run" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: users API-Key YOUR_API_KEY_HERE" \\
  -d '{
    "model": "gpt-4o",
    "prompt": "Tell me a joke.",
    "settings": {
        "temperature": 0.7
    }
  }'`
  }
}

export default function ApiDocsPage() {
  const [copied, setCopied] = useState(false)
  const { user } = useUser()
  const accountHref = user ? '/profile' : '/sign-in'

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success("Copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <Loader />
      <div className="px-4 py-8 mt-12 md:mt-10">
        <div className="max-w-4xl mx-auto py-6">
          <h1 className="text-4xl font-bold mb-4">API Documentation</h1>
          <p className="mb-4 pl-4">
            Welcome to the RentPrompts API. This documentation provides the necessary information to integrate our powerful AI models into your applications.
          </p>

          {/* 1. Authentication */}
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground">
            1. Authentication
          </h2>
          <p className="pl-4 mb-4">
            To use the API, you need a secret key. Follow these steps to generate one:
          </p>
          <ol className="list-decimal pl-10 mb-6 space-y-2">
            <li>Log in to your <Link href={accountHref} className="text-primary hover:underline">RentPrompts Account</Link>.</li>
            <li>Go to your <strong>Profile</strong> (Click your avatar on the top right).</li>
            <li>Click <strong>"Generate API Key"</strong>.</li>
            <li>Copy your key and keep it secure.</li>
          </ol>

          {/* 2. Models Table */}
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground">
            2. Available Models
          </h2>
          <p className="pl-4 mb-6 text-gray-400">
            Below are most popular models. You can use any model using their names.
          </p>
          <div className="pl-4 mb-8">
            <div className="overflow-x-auto border border-gray-700 rounded-lg no-scrollbar">
            <table className="min-w-[800px] w-full text-sm text-left">
              <thead className="bg-gray-800 text-gray-200 font-semibold">
                <tr>
                  <th className="px-4 py-3 border-b border-gray-700">Model Name</th>
                  <th className="px-4 py-3 border-b border-gray-700">Type</th>
                  <th className="px-4 py-3 border-b border-gray-700">Task</th>
                  <th className="px-4 py-3 border-b border-gray-700">Input/Output</th>
                  <th className="px-4 py-3 border-b border-gray-700">Cost (Est.)</th>
                </tr>
              </thead>
              <tbody>
                {modelsData.map((model, index) => (
                  <tr key={index} className="border-b border-gray-800 hover:bg-gray-800/30">
                    <td className="px-4 py-3 font-mono text-white font-medium">{model.name}</td>
                    <td className="px-4 py-3 text-gray-300">{model.type}</td>
                    <td className="px-4 py-3">{model.task}</td>
                    <td className="px-4 py-3">
                        <div>In: {model.input}</div>
                        <div>Out: {model.output}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                        <div className="flex items-center gap-1">
                            <span className="font-semibold text-gray-200">{model.cost}</span>
                            <Image
                                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                alt="Joules"
                                width={16}
                                height={16}
                                className="w-4 h-4"
                            />
                            <span className="text-xs">{model.unit}</span>
                        </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>

          {/* 3. Usage Guide */}
          <h2 className="text-2xl font-semibold mb-4 text-card-foreground">
            3. Usage Examples
          </h2>
          <p className="pl-4 mb-4">
            Select a language below to see how to make a api request.
          </p>

          <div className="pl-4 mb-8">
            <Tabs defaultValue="python" className="w-full">
                <TabsList className="bg-transparent p-0 h-auto gap-4 border-b border-gray-800 w-full justify-start rounded-none mb-4">
                    {Object.entries(codeExamples).map(([key, { label }]) => (
                        <TabsTrigger 
                            key={key} 
                            value={key}
                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-2"
                        >
                            {label}
                        </TabsTrigger>
                    ))}
                </TabsList>
                
                {Object.entries(codeExamples).map(([key, { code, language }]) => (
                <TabsContent key={key} value={key} className="relative mt-0 border border-gray-800 rounded-lg overflow-hidden bg-[#282a36]">
                    <div className="absolute right-2 top-2 z-10">
                        <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 gap-2 text-xs hover:bg-gray-800 text-gray-300"
                            onClick={() => copyToClipboard(code)}
                        >
                            {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                            {copied ? "Copied" : "Copy"}
                        </Button>
                    </div>
                    <div className="overflow-x-auto text-sm font-mono no-scrollbar">
                         <CodeBlock
                            text={code}
                            language={language}
                            showLineNumbers={false}
                            theme={dracula}
                            customStyle={{
                                background: "transparent",
                                padding: '1.5rem',
                                fontSize: '0.875rem',
                                scrollbarWidth: 'none',
                            }}
                        />
                    </div>
                </TabsContent>
                ))}
            </Tabs>
          </div>

          {/* 4. Troubleshooting */}
          <h2 className="text-2xl font-semibold mb-2 text-card-foreground">
            4. Troubleshooting
          </h2>
          <div className="pl-4 mb-4">
               <p className="mb-2 font-medium text-yellow-500">Credits Required</p>
               <p className="mb-4">
                   Your account needs credits (Joules) to run these models. If you receive an <code>Insufficient Balance</code> error, 
                   please check your balance on your <Link href="/profile" className="text-primary hover:underline">Profile Page</Link>.
               </p>
               <p className="mb-2 font-medium">Common Errors</p>
               <ul className="list-disc pl-6 space-y-1">
                  <li><strong>Unauthorized (401):</strong> Check your API Key. It must be valid and active.</li>
                  <li><strong>Not Found (404):</strong> Ensure you are using the correct endpoint URL and model name.</li>
               </ul>
          </div>

        </div>
      </div>
    </>
  )
}
