import React from 'react'
import Image from 'next/image'

interface props {
  image?: any
}
const Images = ({image}:props) => {
  return (
    <div>
      <Image
      className="w-96 h-60 object-cover rounded-lg mr-3 mb-4"
        width="250"
        height="250"
        src= {image?.image?.url ? image?.image?.url : "https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/DummyRapps.png"}
        alt="image"
      />
    </div>
  )
}

export default Images
