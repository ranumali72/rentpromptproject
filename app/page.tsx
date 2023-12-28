
import Container from "@/components/ui/container";
import Image from 'next/image'
import { Button } from "@/components/ui/button";
import ProductList from "@/components/ProductList";
import { ThemeProvider } from "@/components/ThemeProvider";
import Header from "@/components/Header";

import prismadb from "@/lib/prismadb";

async function getPost() {
  const posts = await prismadb.post.findMany({
    where:{published:true },
    include:{
      author:{
        select:{name:true}
      }
    }
  })
  
}

const products = [
  {
    id: "1",
    category: "prompts",
    name: "3d",
    price: "$3.00",
    images: ["/img/1.png"],
  },
  {
    id: "2",
    category: "prompts",
    name: "2-d",
    price: "$3.00",
    images: ["/img/2.png"],
  },
  {
    id: "3",
    category: "prompts",
    name: "audio",
    price: "$1.00",
    images: ["/img/3.png"],
  },
  {
    id: "4",
    category: "material",
    name: "A7 IV",
    price: "$2.00",
    images: ["/img/4.png"],
  },
  {
    id: "5",
    category: "prompts",
    name: "chatbot",
    price: "$2.00",
    images: ["/img/5.png"],
  },
  {
    id: "6",
    category: "prompts",
    name: "AImovie",
    price: "$3.00",
    images: ["/img/6.png"],
  },
  {
    id: "7",
    category: "prompts",
    name: "movie",
    price: "$1.00",
    images: ["/img/1.png"],
  },
  {
    id: "8",
    category: "prompts",
    name: "unbound",
    price: "$6.00",
    images: ["/img/2.png"],
  },
];

export default async function Home() {
  const posts = await getPost()
  console.log({posts})
  return (
      <Container>
        <div className="space-y-10 pb-10">
          <div className="relative isolate px-6 pt-14 lg:px-8">
            <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
              <div className="hidden sm:mb-8 sm:flex sm:justify-center">
              </div>
              <div className="text-center">
                <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-6xl">Create, Explore, Rent Prompts</h1>
                <p className="mt-6 text-lg leading-8   text-gray-700 dark:text-gray-300">Announcing our next place of renting</p>
                <div className="mt-10 flex items-center justify-center gap-x-6">
                  <Button size="lg" className=" py-6 text-xl">
                    Get started
                  </Button>
                  <Button variant="outline" size="lg" className=" py-6 text-xl">
                    Learn more <span aria-hidden="true">→</span>
                  </Button>
                </div>
              </div>
            </div>
            <div className="absolute inset-x-0 top-[calc(100%-13rem)] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]" aria-hidden="true">
              <div className="relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"></div>
            </div>
            <div className="absolute inset-x-0 top-[40px] -z-10 transform-gpu overflow-hidden blur-3xl sm:top-[calc(100%-30rem)]" aria-hidden="true">
              <div className="relative left-[0] aspect-[1155/678] w-[40px] -translate-x-1/2 bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[0] sm:w-[100.1875rem]"></div>
            </div>
          </div>
          <div className="flex flex-col gap-y-8 px-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl">Popular Products</h1>
            <ProductList items={products} />

          </div> 
        </div>
      </Container>
    
  )
}
