import React from 'react'

interface props {
  model: string
}
const Model = ({ model }: props) => {
  return (
    <div>
      <h4 className="bg-white text-indigo-600 px-2 py-1 rounded">{model}</h4>
    </div>
  )
}

export default Model
