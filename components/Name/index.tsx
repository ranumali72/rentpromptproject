import React from 'react'

interface props {
  name: string
}
const Name = ({ name }: props) => {
  return (
    <div>
      <h1 className="text-3xl font-bold">{name}</h1>
    </div>
  )
}

export default Name
