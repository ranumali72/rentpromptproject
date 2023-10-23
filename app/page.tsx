import Image from 'next/image'
import { Button } from '@/components/ui/button'
export default function Home() {
  return (
    <main className="flex p-24">
       <h1 className="text-3xl font-bold underline">
          Hello world!
      </h1>
      <Button> hellow there </Button>
    </main>
  )
}
