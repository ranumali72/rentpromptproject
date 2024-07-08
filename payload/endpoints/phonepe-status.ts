
import { PayloadHandler } from "payload/config";
import { PayloadRequest } from "payload/types";
import crypto from "crypto";
import axios from "axios";
import payload from "payload";
import sha256 from "sha256"

export const phonepeStatus: PayloadHandler = async (
    req: PayloadRequest,
    res
  ) => {
    try {
      // const requestBody = req.body;
      const { user, body, payload } = req;
      payload.logger.info(`request :: ${JSON.stringify(user)}`)
      const transactionId = req.params.txnId;
      if (transactionId) {
        throw new Error("Transaction id is missing in Request");
      }
      
      payload.logger.info(`tx :: ${transactionId}`)
      const merchantId = process.env.PHONEPE_MERCHANT_ID
  
      // const transactionId = req.body?.transactionId;
      const keyIndex = 1;
      const string =
        `/pg/v1/status/${process.env.MERCHANT_ID}/${transactionId}` +
        process.env.SALT;
         // const _sha256 = crypto.createHash("sha256").update(string).digest("hex");
        const _sha256 = sha256(string);
        const checksum = _sha256 + "###" + keyIndex;
  
      const options = {
        method: "GET",
        url: `${process.env.PHONEPE_HOST_UAT}/pg/v1/status/${merchantId}/${transactionId}`,
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          "X-VERIFY": checksum,
          "X-MERCHANT-ID": `${merchantId}`,
        },
      };
      payload.logger.info(`checksum :: ${checksum}`)
      // Check payment status
      const response = await axios.request(options);
      payload.logger.info(`response :: ${JSON.stringify(payload.logger.info(`request :: ${response}`))}`)
      if (response.data.success === true) {
        // const url = `http://localhost:3000/order/success`;
        // Send a response indicating redirection
        // update payment status and place order
        const order:any = await payload.update({
          collection: "orders",
          id: transactionId,
          data: {
              _isPaid: true,
              status: "completed",
          }
      })
      // console.log('Order updated ::', JSON.stringify(order))
      // await payload.update({
      //     collection: "paymentdetails",
      //     where: {
      //         providerTxId: {equals: transactionId},
      //     },
      //     data: {
      //         status: "paid",
      //         payload: verifyRes
      //     }
      // })
      const updatedCoins = await payload.update({
          collection: "users",
          id: user.id,
          data: {
              coinBalance: user.coinBalance ? user.coinBalance + order.totalCoins : 0 + order.totalCoins,
          }
      })
        // payload.logger.info(`updated payment :: ${JSON.stringify(updatedpayment)}`)
        
        payload.logger.info(`success request page`)
        return res.status(201).json({success: true, data: {OrderId: order.id, isPaid: order._isPaid, status: order.status, coinBalance:updatedCoins.coinBalance}})
      } else {
        payload.logger.info(`failure request page`)
        // const url = `http://localhost:3000/order/failure`;
        return res.status(400);
      }
      //TODO: Update the payment status
    } catch (error) {
      console.error("[PAYMENT_ERROR]", error);
      return res.status(500).json({ error: `Error using phonepe API: ${error}` });
    }
  };