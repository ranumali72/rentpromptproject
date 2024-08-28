import React from 'react'

interface props {
  description: string
}
const Description = ({ description }: props) => {
  return (
    <div>
      <p className="text-zinc-300 mb-4">{description}</p>
    </div>
  )
}

export default Description