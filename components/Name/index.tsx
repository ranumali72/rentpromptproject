import React from 'react'

import classes from './index.module.scss'

interface props {
  name: string
}
const Name = ({ name }: props) => {
  return (
    <div className={classes.container}>
      <h1 className={classes.name}>{name}</h1>
    </div>
  )
}

export default Name
