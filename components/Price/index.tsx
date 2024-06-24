import React from 'react'

import classes from './index.module.scss'

interface props {
  price: number
}
const Price = ({ price }: props) => {
  return (
    <div className={classes.container}>
      <h3>{price}</h3>
    </div>
  )
}

export default Price
