import { buildConfig } from "payload/config";
import { webpackBundler } from "@payloadcms/bundler-webpack";
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { slateEditor } from "@payloadcms/richtext-slate";
import path from "path";
import { Products } from "./payload/collections/Products/Products";
import { Models } from "./payload/collections/Models/Models";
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
import Courses from "./payload/collections/Courses";
import { handler } from "./payload/endpoints/runModel";
import Dashboard from "./payload/components/views/Dashboard";
import { Logo } from "./payload/components/graphics/Logo";
import { phonepeStatus } from "./payload/endpoints/phonepe-status";
import { Icon } from "./payload/components/graphics/Icon";
import { s3Adapter } from "@payloadcms/plugin-cloud-storage/s3";
import { cloudStorage } from "@payloadcms/plugin-cloud-storage";
import { ContactInfo } from "./payload/collections/ContactInfo";
import ForceProvider from "./payload/provider/ForceProvider";
import ForceThemeProvider from "./payload/ForceThemeProvider"
import { RappsPurchase } from "./payload/collections/RappsPurchase";
import { Wallet } from "./payload/collections/Wallet";
import { Nav } from "./payload/components/Nav";

const mockModulePath = path.resolve(__dirname, "./emptyModuleMock.js");

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "",

  collections: [
    Users,
    Products,
    Media,
    ProductFiles,
    Orders,
    Models,
    Bounties,
    Blogs,
    Rapps,
    Purchases,
    RappsPurchase,
    Prices,
    PaymentDetails,
    ContactInfo,
    Courses,
    Wallet,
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
  ],
  admin: {
    user: "users",
    css: path.resolve(__dirname, "./payload/style.css"),
    bundler: webpackBundler(),
    meta: {
      titleSuffix: "- RentPrompts",
      favicon: "/favicon.ico",
      ogImage: "/favicon.ico",
    },
    components: {
      providers:[ForceThemeProvider],
      //Nav:Nav, 
      views: {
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
            '@':path.resolve(__dirname),
            //dotenv: path.resolve(__dirname, './emptyModuleMock.js'),
            [path.resolve(__dirname, './payload/endpoints/phonepe-pay')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/phonepe-status')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/purchaseBounty')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/purchaseProduct')]: mockModulePath,
            [path.resolve(__dirname, './payload/endpoints/purchaseRapps')]: mockModulePath,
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
    cloudStorage({
      collections: {
        media: {
          adapter: s3Adapter({
            config: {
              credentials: {
                accessKeyId: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_PUBLIC_ACCESS_KEY,
                secretAccessKey: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_PUBLIC_SECRET_KEY,
              },
              region: "auto",
              endpoint: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_ENDPOINT,
            },
            bucket: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_PUBLIC_BUCKET_NAME,
          }),
        },
        product_files: {
          adapter: s3Adapter({
            config: {
              credentials: {
                accessKeyId: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_ACCESS_KEY,
                secretAccessKey: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_SECRET_KEY,
              },
              region: "auto",
              endpoint: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_ENDPOINT,
            },
            bucket: process.env.PAYLOAD_PUBLIC_CLOUDFLARE_BUCKET_NAME,
          }),
        },
        //  media: {
        //   adapter: s3Adapter({
        //     config: {
        //       credentials: {
        //         accessKeyId: "d093ea78de8145907329bc2e138e4ac7",
        //         secretAccessKey:"09bdc87e60e00c48f9f979a6e2441beab493006ebcc2d4e5a7386b7e4080ea7f",
        //       },
        //       region: "auto",
        //       endpoint: "https://6f5872827cafa9e21baa89d28813a330.r2.cloudflarestorage.com",
        //     },
        //     bucket:"rentprompts-public-prod",
        //   }),
        // },
        // product_files: {
        //   adapter: s3Adapter({
        //     config: {
        //       credentials: {
        //         accessKeyId: "cb71ea3ae9f6e805a48b24b8ec5baef8",
        //         secretAccessKey: "ea8360c9cda6f2ed06e33b2eff98cade87933451894ed75f84300a86631bb3d9",
        //       },
        //       region: "auto",
        //       endpoint: "https://6f5872827cafa9e21baa89d28813a330.r2.cloudflarestorage.com",
        //     },
        //     bucket:"rentprompts-community-prod",
        //   }),
        // },
      },
    }),
  ],
});


