// import React from 'react'
// import Image from 'next/image'

// import classes from './index.module.scss'

// interface props {
//   image: 'https://images.unsplash.com/photo-1617854818583-09e7f077a156?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
// }
// const Images = () => {
//   return (
//     <div className={classes.container}>
//       <img
//         className={classes.img}
//         width="250"
//         height="250"
//         src="https://images.unsplash.com/photo-1617854818583-09e7f077a156?q=80&w=2940&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
//         alt="image"
//       />
//     </div>
//   )
// }

// export default Images


import React from 'react'
import Image from 'next/image'

interface props {
  image?: any
}
const Images = ({image}:props) => {
  return (
    <div>
      <Image
      className="w-96 h-60 object-cover rounded-lg mr-3 mb-4"
        width="250"
        height="250"
        src= {image?.image?.url}
        alt="image"
      />
    </div>
  )
}

export default Images
