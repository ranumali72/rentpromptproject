import React from 'react'

import classes from './index.module.scss'

interface props {
  modelType: string
}
const ModelType = ({ modelType }: props) => {
  return (
    <div className={classes.container}>
      <h4>{modelType}</h4>
    </div>
  )
}

export default ModelType
