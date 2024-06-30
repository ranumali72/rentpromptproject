import React from 'react'
import SerializeRapp from './serializeRapp'
import serializeModel from './serializeModel'

export const RenderRapp: React.FC<{ content: any; id: string }> = ({ content, id }) => {
  if (!content) {
    return null
  }
  return <div id="root">{SerializeRapp(content, id)}</div>
}
export const RenderModel: React.FC<{ content: any }> = ({ content }) => {
  if (!content) {
    return null
  }
  return <div>{serializeModel(content)}</div>
}
