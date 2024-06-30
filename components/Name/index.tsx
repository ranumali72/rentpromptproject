// import React from 'react'

// import classes from './index.module.scss'

// interface props {
//   name: string
// }
// const Name = ({ name }: props) => {
//   return (
//     <div className={classes.container}>
//       <h1 className={classes.name}>{name}</h1>
//     </div>
//   )
// }

// export default Name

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
