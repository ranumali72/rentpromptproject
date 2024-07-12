
import axios from "axios";
// import CryptoJS from "crypto-js"
import { generateChecksum } from "../utilities/generateChecksum";

export const createPhonePePayIntent = async ({total, orderId, user}:any): Promise<any> => {
  const data = {
    merchantId: process.env.PHONEPE_MERCHANT_ID,
    merchantTransactionId: orderId,
    merchantUserId: process.env.MUID,
    amount: total * 100,
    redirectUrl: `${process.env.PAYLOAD_PUBLIC_SERVER_URL}/orders/${orderId}`, // configure this, it should be front end success page
    callbackUrl: `${process.env.PAYLOAD_PUBLIC_SERVER_URL}/api/phonepe-status/${orderId}`,
    redirectMode: "REDIRECT",
    mobileNumber: 9131233767, // get it from BE, if user doesnt have a number then use a default number
    paymentInstrument: {
      type: "PAY_PAGE",
    },
  };
// const data  = {
//     "merchantId": "RENTPROMPTSUAT",
//     "merchantTransactionId": "MT7850590068188107",
//     "merchantUserId": "MUID123",
//     "amount": 10000,
//     "redirectUrl": "https://webhook.site/callback-url",
//     "redirectMode": "REDIRECT",
//     "callbackUrl": "https://webhook.site/callback-url",
//     "mobileNumber": "9999999999",
//     "paymentInstrument": {
//       "type": "PAY_PAGE"
//     }
//   }
  //const _reqpayload = JSON.stringify(data);
  // console.log(`_reqpayload :: ${_reqpayload}`);

  const { checksum, payloadMain } = generateChecksum(data);
  

  console.log(`checksum :: ${checksum}, ${payloadMain}`);

  const URL = `${process.env.PHONEPE_HOST_UAT}/pg/v1/pay`;
  console.log(`url :: ${URL}`);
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
  console.log("==============================================================")
  console.log('final resp ::', response)
  console.log("================================================================")
  return response.data;
};
