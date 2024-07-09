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

const mockModulePath = path.resolve(__dirname, "./emptyModuleMock.js");

dotenv.config({
  path: path.resolve(__dirname, "../.env.production"),
});
console.log("config in payload config", dotenv.config());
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
      method: "get",
      handler: phonepeStatus,
    },
  ],
  admin: {
    user: "users",
    css: path.resolve(__dirname, "./payload/style.css"),
    bundler: webpackBundler(),
    meta: {
      titleSuffix: "- RentPrompt",
      favicon: "/next.svg",
      ogImage: "/next.svg",
    },
    components: {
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
            [path.resolve(__dirname, "./payload/endpoints/phonepe-pay")]:
              mockModulePath,
            [path.resolve(__dirname, "./payload/endpoints/phonepe-status")]:
              mockModulePath,
            [path.resolve(__dirname, "./payload/endpoints/purchaseBounty")]:
              mockModulePath,
            [path.resolve(__dirname, "./payload/endpoints/purchaseProduct")]:
              mockModulePath,
            [path.resolve(__dirname, "./payload/endpoints/likes")]:
              mockModulePath,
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
  
});
