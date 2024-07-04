// import React from 'react'

// import classes from './index.module.scss'

// interface props {
//   description: string
// }
// const Description = ({ description }: props) => {
//   return (
//     <div className={classes.container}>
//       <p>{description}</p>
//     </div>
//   )
// }

// export default Description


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