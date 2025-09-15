
import axios from "axios";
// import CryptoJS from "crypto-js"
import { generateChecksum } from "../utilities/generateChecksum";

export const createPhonePePayIntent = async ({total, orderId, user}:any): Promise<any> => {
  // console.log("I'm inside the createPhonePayIntent")
  // console.log("M ID env :: ", process.env.PHONEPE_MERCHANT_ID)
  // console.log(" MUID env :: ", process.env.MUID)
  const data = {
    merchantId: process.env.PHONEPE_MERCHANT_ID,
    merchantTransactionId: orderId,
    merchantUserId: process.env.MUID,
    amount: Math.round(total * 100),
    redirectUrl: `${process.env.NEXT_PUBLIC_SERVER_URL}/payment-success?orderId=${orderId}`,
    callbackUrl: `${process.env.NEXT_PUBLIC_SERVER_URL}/api/phonepe-status/${orderId}`,
    redirectMode: "REDIRECT",
    paymentInstrument: {
      type: "PAY_PAGE",
    },
  };

  const { checksum, payloadMain } = generateChecksum(data);

  const URL = `${process.env.PHONEPE_HOST}/pg/v1/pay`;
  const options = {
    method: "POST",
    url: URL,
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      // 'Access-Control-Allow-Origin': '*',
      // 'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,PATCH,OPTIONS',
      "X-VERIFY": checksum,
    },
    data: {
      request: payloadMain,
    },
  };

  const response = await axios.request(options);
  // console.log("==============================================================")
  // console.log('final resp ::', response)
  // console.log("================================================================")
  return response.data;
};

export const createCoursePhonePePayIntent = async ({total, orderId, user}:any): Promise<any> => {
  const data = {
    merchantId: process.env.PHONEPE_MERCHANT_ID,
    // Align with workshop: use orderId as merchantTransactionId for simpler verification
    merchantTransactionId: orderId,
    merchantUserId: process.env.MUID,
    amount: Math.round(total * 100),
    // Redirect to course success page; include tx param equal to orderId for client verify
    redirectUrl: `${process.env.NEXT_PUBLIC_SERVER_URL}/academy/course-success?orderId=${orderId}&tx=${orderId}`,
    // Callback not strictly used by our course flow (client verifies), but provided for completeness
    callbackUrl: `${process.env.NEXT_PUBLIC_SERVER_URL}/api/courses/verify-phonepe`,
    redirectMode: "REDIRECT",
    paymentInstrument: {
      type: "PAY_PAGE",
    },
  };

  const { checksum, payloadMain } = generateChecksum(data);

  const URL = `${process.env.PHONEPE_HOST}/pg/v1/pay`;
  const options = {
    method: "POST",
    url: URL,
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      "X-VERIFY": checksum,
    },
    data: {
      request: payloadMain,
    },
  };

  const response = await axios.request(options);
  return response.data;
};

export const createWorkshopPhonePePayIntent = async ({total, orderId, user}:any): Promise<any> => {
  const data = {
    merchantId: process.env.PHONEPE_MERCHANT_ID,
    merchantTransactionId: orderId,
    merchantUserId: process.env.MUID,
    amount: Math.round(total * 100),
    redirectUrl: `${process.env.NEXT_PUBLIC_SERVER_URL}/payment-success?orderId=${orderId}`,
    callbackUrl: `${process.env.NEXT_PUBLIC_SERVER_URL}/api/verify-workshop-phonepe/${orderId}`,
    redirectMode: "REDIRECT",
    paymentInstrument: {
      type: "PAY_PAGE",
    },
  };

  const { checksum, payloadMain } = generateChecksum(data);

  const URL = `${process.env.PHONEPE_HOST}/pg/v1/pay`;
  const options = {
    method: "POST",
    url: URL,
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      "X-VERIFY": checksum,
    },
    data: {
      request: payloadMain,
    },
  };

  const response = await axios.request(options);
  return response.data;
};
