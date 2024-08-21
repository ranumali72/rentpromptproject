import express from "express";
import { getPayloadClient } from "./server/get-payload";
import { nextApp, nextHandler } from "./server/next-utils";
import webhookRouter from "./webhooks";
import nextBuild from "next/dist/build";
import path from "path";
import getRoutes from "./routes/getRoute";
import userRouter from "./routes/userRoute";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { downloadFiles } from "./routes/downloadFiles";

// dotenv.config({
//   path: path.resolve(__dirname, "../.env.production"),
// });
// console.log("config in expressServer", dotenv.config());
console.log("Inside express server...next build ::", process.env.NEXT_BUILD);
const app = express();
const PORT = Number(process.env.PORT) || 3000;
console.log("NEXT BUILD config in expressServer:: ", process.env.NEXT_BUILD);
const start = async () => {
  const payload = await getPayloadClient({
    initOptions: {
      express: app,
      onInit: async (cms) => {
        cms.logger.info(`Admin URL: ${cms.getAdminURL()}`);
      },
    },
  });

  if (process.env.NEXT_BUILD) {
    app.listen(PORT, async () => {
      payload.logger.info("Next.js is building for production");

      // @ts-expect-error
      await nextBuild(path.join(__dirname, "../"));

      process.exit();
    });

    return;
  }
  

  // const s3Client = getS3Client();
  payload.logger.info("Next.js is going to start...setting up routes...");
  app.use(express.json()); // Parse JSON request bodies
  app.use(express.urlencoded({ extended: true }));
  // app.use("/cart", payload.authenticate, cartRouter);
  // app.use("/api", paymentRouter);
  // app.use(bodyParser());
  app.use("/api2", webhookRouter);
  app.use("/api2", getRoutes);
  app.use("/api2/user", userRouter);
  app.use("/api2/downloadFile/:type/:id/:fileName/:userId", downloadFiles);
  payload.logger.info("Next.js is going to start...");
  app.use((req, res) => nextHandler(req, res));
  nextApp.prepare().then(() => {
    payload.logger.info("Next.js started");

    app.listen(PORT, async () => {
      payload.logger.info(
        `Next.js App URL: ${process.env.NEXT_PUBLIC_SERVER_URL}`
      );
    });
  });
};

start();
