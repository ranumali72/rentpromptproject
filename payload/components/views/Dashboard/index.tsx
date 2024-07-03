import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useHistory } from 'react-router-dom'

import type { Props } from './types'

import Button from '../../elements/Button'
import Card from '../../elements/Card'
import { Gutter } from '../../elements/Gutter'

import './index.scss'
import ExampleComponent from '../../elements/ExampleComponent'
import HeroComponent from '../../elements/HeroComponent'
import { BackgroundColor } from '../../elements/BackgroundColor'
import Tooltip from '../../elements/Tooltip'
import { ShimmerEffect } from '../../elements/ShimmerEffect'

const baseClass = 'dashboard'

const Dashboard: React.FC = () => {
  
  const { push } = useHistory()
  const { i18n, t } = useTranslation('general')
   
  return (
    <div className={baseClass}>
      <Gutter className={`${baseClass}__wrap`}>
        {/* <h1>Welcome to RentPrompts</h1> */}
        <HeroComponent/>
        <Tooltip children={undefined} />
        <ShimmerEffect />
     
      
        
        {/* Main Content */}
        {/* <div className="main-body">
     
          <picture className="morning-img hidden">      
            <img
            className="header-desktop"
            src="https://github.com/ecemgo/mini-samples-great-tricks/assets/13468728/cce4084a-01a4-428d-961f-935bafe7a6e3"
            alt=""
            />
          </picture> 
          <ExampleComponent/>
          
        </div>
          */}
      </Gutter>
    </div>
  )
}

export default Dashboard
