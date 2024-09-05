import { getPayloadClient } from "../server/get-payload";
import express, { Request, Response } from "express";
const router = express.Router();

const create = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const payload = await getPayloadClient();

  if (!email || !password) {
    return res.status(200).send({
      success: false,
      message: "Email or Password not received",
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

    if (users.length !== 0)
      return res
        .status(200)
        .send({ success: false, message: "User already exists" });

    await payload.create({
      collection: "users",
      data: {
        email,
        password,
        role: "user",
        followers: [],
        following: [],
        coinBalance: 0,
        // user_name: email.split("@")[0],
      },
    });

    return res.status(201).send({ success: true, message: "User created" });
  } catch (e) {
    console.log("Error in create userRoute.ts", e.message);
    return res
      .status(500)
      .send({ success: false, message: "Internal Server Error" });
  }
};

const signIn = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const payload = await getPayloadClient();

  if (!email || !password) {
    return res.status(200).send({
      success: false,
      message: "Email or Password not received",
    });
  }

  try {
    const hel = await payload.login({
      collection: "users",
      data: {
        email,
        password,
      },
      res,
    });

    return res
      .status(200)
      .send({ success: true, message: "Logged in successfully" });
  } catch (err) {
    return res.status(500).send({ success: false, message: err.message });
  }
};

const verifyEmail = async (req: Request, res: Response) => {
  const { token } = req.body;

  const payload = await getPayloadClient();

  const isVerified = await payload.verifyEmail({
    collection: "users",
    token,
  });

  if (!isVerified)
    return res.status(401).send({ success: false, message: "UNAUTHORIZED" });

  return res.status(200).send({ success: true, message: "Email Verified" });
};

router.post("/create", create);
router.post("/signin", signIn);
//router.post("/verifyEmail", verifyEmail);

export default router;
