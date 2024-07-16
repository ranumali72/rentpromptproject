import React from 'react'

import type { Props } from './types'

const RenderCustomComponent: React.FC<Props> = (props) => {
  const { CustomComponent, DefaultComponent, componentProps } = props

  return <DefaultComponent {...componentProps} /> 
}

export default RenderCustomComponent