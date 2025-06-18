// types/global.d.ts
import type { Server as SocketIOServer } from "socket.io";
// import type {Server as SocketIOServer} from "socket"

declare global {
  var io: SocketIOServer;
}
