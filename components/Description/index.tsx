import React from 'react'

import classes from './index.module.scss'

interface props {
  description: string
}
const Description = ({ description }: props) => {
  return (
    <div className={classes.container}>
      <p>{description}</p>
    </div>
  )
}

export default Description
