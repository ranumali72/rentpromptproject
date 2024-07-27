import { buildConfig } from "payload/config";
import { webpackBundler } from "@payloadcms/bundler-webpack";
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { slateEditor } from "@payloadcms/richtext-slate";
import path from "path";
import dotenv from "dotenv";
import { Products } from "./payload/collections/Products/Products";
import { Models } from "./payload/collections/Models/Models";
// import { ModelSpaces } from "./payload/collections/Rent/ModelSpaces";
import { Media } from "./payload/collections/Media";
import { ProductFiles } from "./payload/collections/ProductFile";
import { Rapps } from "./payload/collections/Rapps/Rapps";
import { Bounties } from "./payload/collections/Bounties";
import { Users } from "./payload/collections/Users/Users";
import { Blogs } from "./payload/collections/Blogs";
import { Purchases } from "./payload/collections/Purchases";
import { Prices } from "./payload/collections/Prices";
import { Orders } from "./payload/collections/Orders";
import { PaymentDetails } from "./payload/collections/PaymentDetails";
import { verifyRazorPay } from "./payload/endpoints/verify-razorpay";
import  Courses  from "./payload/collections/Courses";
// import {
//   constructTemplate,
//   fillTemplate,
// } from "./payload/utilities/constructTemplate";
// import groqModelCall from "./payload/utilities/groqModel";
import localModelCall from "./payload/utilities/localModel";
import openaiModelCall from "./payload/utilities/openaiModel";
import { handler } from "./payload/endpoints/runModel";
import Dashboard from "./payload/components/views/Dashboard";
import { Logo } from "./payload/components/graphics/Logo";
import { phonepeStatus } from "./payload/endpoints/phonepe-status";
import { Icon } from "./payload/components/graphics/Icon";
import { s3Adapter } from "@payloadcms/plugin-cloud-storage/s3";
import { cloudStorage } from "@payloadcms/plugin-cloud-storage";
//import { payloadCloud } from '@payloadcms/plugin-cloud'
import { ContactInfo } from "./payload/collections/ContactInfo";
import ForceProvider from "./payload/provider/ForceProvider";
import ForceThemeProvider from "./payload/ForceThemeProvider"

//import  Nav  from "./payload/components/Nav";

const mockModulePath = path.resolve(__dirname, "./emptyModuleMock.js");

// dotenv.config({
//   path: path.resolve(__dirname, "../.env"),
// });
// console.log("config in payload config", dotenv.config());

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "",

  collections: [
    Users,
    Products,
    Media,
    ProductFiles,
    Orders,
    Models,
    // ModelSpaces,
    Bounties,
    Blogs,
    Rapps,
    Purchases,
    Prices,
    PaymentDetails,
    ContactInfo,
    Courses,
  ],
  routes: {
    admin: "/sell",
  },
  endpoints: [
    {
      path: "/hello",
      handler: (req, res) => {
        res.send({ ex: "hi buddy" });
      },
      method: "get",
    },
    {
      path: "/run/:id",
      handler: handler,
      method: "post",
    },
    {
      path: "/verify-razorpay",
      method: "post",
      handler: verifyRazorPay,
    },
    {
      path: "/phonepe-status/:txnId",
      method: "post",
      handler: phonepeStatus,
    },
    // {
    //   path: "/verify-phonepe",
    //   method: "post",
    //   // handler: ,
    // },
  ],
  admin: {
    user: "users",
    css: path.resolve(__dirname, "./payload/style.css"),
    //css: path.resolve(__dirname, "./payload/theme.css"),
    bundler: webpackBundler(),
    meta: {
      titleSuffix: "- RentPrompts",
      favicon: "/favicon.ico",
      ogImage: "/favicon.ico",
    },
    components: {
      providers:[ForceThemeProvider],
   //  Nav:Nav, 
      views: {
        // Login: CustomLogin,
        Dashboard: Dashboard,
      },
      graphics: {
        Logo,
        Icon,
      },
    },
    webpack: (config) => {
      return {
        ...config,
        resolve: {
          ...config.resolve,
          alias: {
            ...config.resolve?.alias,
            dotenv: path.resolve(__dirname, "./dotenv"),
            //dotenv: path.resolve(__dirname, './emptyModuleMock.js'),
            [path.resolve(__dirname, './payload/endpoints/phonepe-pay')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/phonepe-status')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/purchaseBounty')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/purchaseProduct')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/likes')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/buy-coins')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/follow-details')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/likes-details')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/runModel')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/verify-phonepe')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/verify-razorpay')]: mockModulePath,
            [path.resolve(__dirname, './payload/hooks/auditlog')]: mockModulePath,
            [path.resolve(__dirname, './payload/lib/phonepe')]: mockModulePath,
            [path.resolve(__dirname, './payload/lib/razorpay')]: mockModulePath,
            [path.resolve(__dirname, './payload/utilities/calculateOrderFins')]: mockModulePath,
            [path.resolve(__dirname, './payload/utilities/generateChecksum')]: mockModulePath,
            [path.resolve(__dirname, './payload/access/admins')]: mockModulePath,
            [path.resolve(__dirname, './payload/access/adminsOrLoggedIn')]: mockModulePath,
            [path.resolve(__dirname, './payload/access/adminsOrLoggedUser')]: mockModulePath,
            [path.resolve(__dirname, './payload/access/anyone')]: mockModulePath,
            [path.resolve(__dirname, './payload/access/customError')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Blogs/access/isAdminOrHasAccess')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Blogs/hooks/auditlog')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Bounties/hooks/afterDelete')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Bounties/hooks/beforeDelete')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Bounties/hooks/readAccess')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Orders/access/readAccess')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/PaymentDetails/access/readAccess')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/PaymentDetails/access/createAccess')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Prices/endpoints/securePriceData')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Products/endpoints/secureProductData')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Purchases/access/createAccess')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Purchases/access/readAccess')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Users/access/adminAndUser')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Users/endpoints/customer')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Users/endpoints/publicProfile')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Users/hooks/ensureFirstUserIsAdmin')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Users/hooks/loginAfterCreate')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Users/hooks/resolveDuplicatePurchases')]: mockModulePath,
            [path.resolve(__dirname, './payload/collections/Users/checkRole')]: mockModulePath,
          },
        },
      };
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
    outputFile: path.resolve(__dirname, "server/payload-types.ts"),
  },
  cors: [
    "https://checkout.stripe.com",
    "https://mercury-uat.phonepe.com/transact/simulator?token=*",
    "https://api-preprod.phonepe.com",
    "https://developer.phonepe.com",
    "https://checkout.razorpay.com",
    process.env.PAYLOAD_PUBLIC_SERVER_URL || "http://localhost:3000/*",
  ].filter(Boolean),
  csrf: [
    "https://checkout.stripe.com",
    "https://mercury-uat.phonepe.com/*",
    "https://api-preprod.phonepe.com",
    "https://developer.phonepe.com",
    "https://checkout.razorpay.com/v1/checkout.js",
    process.env.PAYLOAD_PUBLIC_SERVER_URL || "http://localhost:3000/*",
  ].filter(Boolean),
  plugins: [
    // stripePlugin({
    //   stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
    //   isTestKey: Boolean(process.env.PAYLOAD_PUBLIC_STRIPE_IS_TEST_KEY),
    //   stripeWebhooksEndpointSecret: process.env.STRIPE_WEBHOOKS_SIGNING_SECRET,
    //   rest: false,
    //   webhooks: {
    //     'product.created': productUpdated,
    //     'product.updated': productUpdated,
    //     'price.updated': priceUpdated,
    //   },
    // }),
    // redirects({
    //   collections: ['pages', 'products'],
    // }),
    // nestedDocs({
    //   collections: ['categories'],
    // }),
    // seo({
    //   collections: ['pages', 'products', 'blogs', 'bounties'],
    //   generateTitle,
    //   uploadsCollection: 'media',
    // }),
    cloudStorage({
      collections: {
        'media': {
          adapter: s3Adapter({
            config: {
              credentials: {
                accessKeyId: "b690c23fb1722dd4612707e7feab701d",
                secretAccessKey: "08c471c7322f5419d29ffd1d191fc3467f693bef8c553f39bdfd2bbd048f95eb",
              },
              region: 'auto',
              endpoint: "https://6f5872827cafa9e21baa89d28813a330.r2.cloudflarestorage.com",
            },
            bucket: "rentprompts-public-assets",
          }),
        },
        'product_files': {
          adapter: s3Adapter({
            config: {
              credentials: {
                accessKeyId: "053f25be15a2b1c8935992d9649587d3",
                secretAccessKey: "d4e5bb6781642f2bc1a6ab19d65fa8f7f9495b011a7b365b464d0c65f6ae0836",
              },
              region: 'auto',
              endpoint: "https://6f5872827cafa9e21baa89d28813a330.r2.cloudflarestorage.com",
            },
            bucket: "rentprompts-community-assets",
          }),
        },
      }
    }),    
  ]
});

