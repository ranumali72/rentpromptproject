import { Card } from "@/components/ui/card"

interface CourseCardProps {
  id: number
  title: string
  instructor: string
  price: number
  image: string
}


export default function CourseCard({ id, title, instructor, price, image }: CourseCardProps) {
  return (
        <Card key={id} className="relative bg-card cursor-pointer border-2 border-border/80 rounded-2xl overflow-hidden group hover:border-border transition-colors duration-300">
          {/* Number Badge */}
          <div className="absolute top-4 left-4 z-10">
            <div className="bg-accent text-foreground font-bold text-lg px-3 py-1 rounded">{id}</div>
      </div>

      {/* Course Image */}
      <div className="aspect-[4/3] overflow-hidden">
        <img
          src={image || "/placeholder.svg"}
          alt={title}
          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
        />
      </div>

      {/* Course Info */}
      <div className="p-6 space-y-4">
        <div>
          <h3 className="text-secondary-foreground text-xl font-semibold mb-2 text-balance">{title}</h3>
          <p className="text-muted-foreground text-sm">By {instructor}</p>
        </div>

        {/* Price */}
        <div className="pt-2">
          <p className="text-muted-foreground text-sm uppercase tracking-wide mb-1">WORTH</p>
          <p className="text-secondary-foreground text-2xl font-bold">₹{price.toLocaleString("en-IN")}</p>
        </div>
      </div>
    </Card>
  )
}
