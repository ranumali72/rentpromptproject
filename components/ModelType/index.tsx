// import React from 'react'

// import classes from './index.module.scss'

// interface props {
//   modelType: string
// }
// const ModelType = ({ modelType }: props) => {
//   return (
//     <div className={classes.container}>
//       <h4>{modelType}</h4>
//     </div>
//   )
// }

// export default ModelType

import React from 'react'


interface props {
  modelType: string
}
const ModelType = ({ modelType }: props) => {
  return (
    <div>
      <h4 className="bg-white text-indigo-600 px-2 py-1 rounded mr-3">{modelType}</h4>
    </div>
  )
}

export default ModelType
