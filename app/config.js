/* eslint-disable no-unused-vars */
import path from 'path'
import merge from 'lodash/merge'

/* istanbul ignore next */
const requireProcessEnv = (name) => {
  if (!process.env[name]) {
    throw new Error('You must set the ' + name + ' environment variable')
  }
  return process.env[name]
}

/* istanbul ignore next */
if (process.env.NODE_ENV !== 'production') {
  const dotenv = require('dotenv-safe')
  dotenv.config({
    path: path.join(__dirname, '../../.env'),
    // dotenv >= 17 (a peer of dotenv-safe 9) logs every load unless told not to.
    quiet: true
  })
}

const config = {
  all: {
    env: process.env.NODE_ENV || 'development',
    root: path.join(__dirname, '..'),
  },
  test: { },
  development: {
    
  },
  production: {
    
  }
}

module.exports = merge(config.all, config[config.all.env])
export default module.exports