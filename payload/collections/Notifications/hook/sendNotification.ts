
import { getIO } from "@/server/socketServer";
import type { AfterChangeHook } from "payload/dist/collections/config/types";

export const notifyUser: AfterChangeHook = async ({ doc }) => {
  const io = getIO();
  console.log("const io get io",doc)
  io.emit("new-notification", doc);
};
