import { getPayloadClient } from "../server/get-payload";
import express, { Request, Response } from "express";
const router = express.Router();

const create = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const payload = await getPayloadClient();

  if (!email || !password) {
    return res.send({
      success: false,
      error: "email or password not received",
    });
  }

  try {
    // check if user already exists
    const { docs: users } = await payload.find({
      collection: "users",
      where: {
        email: {
          equals: email,
        },
      },
    });

    if (users.length !== 0) return res.json({ code: "CONFLICT" });

    await payload.create({
      collection: "users",
      data: {
        email,
        password,
        role: "user",
        followers: [],
        following: [],
        coinBalance: 50,
        // user_name: email.split("@")[0],
      },
    });

    return res.json({ success: true, sentToEmail: email });
  } catch (e) {
    return res.json({ success: false, error: e.message });
  }
};

const signIn = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const payload = await getPayloadClient();

  if (!email || !password) {
    return res.send({
      success: false,
      error: "email or password not received",
    });
  }

  try {
    await payload.login({
      collection: "users",
      data: {
        email,
        password,
      },
      res,
    });

    return res.json({ success: true });
  } catch (err) {
    return res.json({ code: "UNAUTHORIZED", error: err.message });
  }
};

const verifyEmail = async (req: Request, res: Response) => {
  const { token } = req.body;

  const payload = await getPayloadClient();

  const isVerified = await payload.verifyEmail({
    collection: "users",
    token,
  });

  if (!isVerified) return res.json({ code: "UNAUTHORIZED" });

  return res.json({ success: true });
};

router.post("/create", create);
router.post("/signin", signIn);
//router.post("/verifyEmail", verifyEmail);

export default router;
