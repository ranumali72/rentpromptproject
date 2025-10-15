import React from 'react'
import Image from 'next/image'

interface props {
  image: any
}
const BlogImages = ({image}:props) => {
  return (
    <div>
      <Image
      className="w-full h-60 object-cover rounded-lg mr-3 mb-4"
        width="250"
        height="250"
        src= {image.image.url}
        alt="image"
        fill
      />
    </div>
  )
}

export default BlogImages
