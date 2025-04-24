// lib/pusher.ts
import Pusher from "pusher";


export const pusher = new Pusher({
    appId: "1978392",
    key: "9a890c4db42984ec80fe",
    secret: "97e88d0ef9259075df93",
    cluster: "ap2",
    useTLS: true
  });
 