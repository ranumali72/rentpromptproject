import React from 'react'

import classes from './index.module.scss'

interface props {
  model: string
}
const Model = ({ model }: props) => {
  return (
    <div className={classes.container}>
      <h4>{model}</h4>
    </div>
  )
}

export default Model
