import { buildConfig } from 'payload/config'
import { webpackBundler } from '@payloadcms/bundler-webpack'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { slateEditor } from '@payloadcms/richtext-slate'
import path from 'path'
import dotenv from 'dotenv'
import { Products } from './payload/collections/Products/Products'
import {  Models  } from './payload/collections/Models'
import {  ModelSpaces  } from './payload/collections/Rent/ModelSpaces'
import { Media } from './payload/collections/Media'
import { ProductFiles } from './payload/collections/ProductFile'
import { Orders } from './payload/collections/Orders'
import { Temp } from './payload/collections/Temp'
import { Rapps } from './payload/collections/Rapps/Rapps'
import { Bounties } from './payload/collections/Bounties'
import { Users } from './payload/collections/Users'
import { Blogs } from './payload/collections/Blogs'
import { Purchases } from './payload/collections/Purchases'
import { Prices } from './payload/collections/Prices'



dotenv.config({
  path: path.resolve(__dirname, '../.env'),
})

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',

  collections: [Users, Products, Media, Temp, ProductFiles, Orders, Models, ModelSpaces, Bounties, Blogs, Rapps, Purchases, Prices], 
  routes: {
    admin: '/sell',
  },
  admin: {
    user: 'users',
    bundler: webpackBundler(),
    meta: {
      titleSuffix: '- RentPrompt',
      favicon: '/next.svg',
      ogImage: '/next.svg',
    },
  },
  rateLimit: {
    max: 2000,
  },
  editor: slateEditor({}),
  db: mongooseAdapter({
    url: process.env.MONGODB_URL!,
  }),
  typescript: {
    outputFile: path.resolve(__dirname, 'server/payload-types.ts'),
  },
})