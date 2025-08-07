import payload from "payload";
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
        tokens: 0,
        assetStorageLimitMB: 30, 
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

    // check if user already exists
    const { docs: users } = await payload.find({
      collection: "users",
      where: {
        email: {
          equals: email,
        },
      },
    });

    if (users.length === 0) {
  return res.status(200).send({
    success: false,
    message: "User not found. Please check your email.",
  });
}

  if (users[0].role === "entUser") {
    return res.status(200).send({
      success: false,
      message: "Enterprise user can't login here",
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
  const { token } = req.params;

  // const payload = await getPayloadClient();

  try {
    const user = await payload.find({
      collection: "users",
      where: {  
      _verificationToken: {
          equals: token,
        },
      },
    })

    const getUser = user.docs[0]

    const req = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/verify/${token}`, {
      method: "POST", 
      // credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await req.json();
    const status = req.ok;

    if(status){
      const updatedUser = await payload.update({
        collection: "users",
        id: getUser?.id,
        data: {
          coinBalance: 25
        }

      })
    }

    return res.json({ success: true, message: "Verified", status})
  } catch (err) {
    return res.json({ code: "UNAUTHORIZED", error: err.message });
  }

};


const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  const payload = await getPayloadClient();

  if (!email) {
    return res.status(400).json({
      success: false,
      error: "Email not received",
    });
  }

  try {
    // Check if user exists
    const { docs: users } = await payload.find({
      collection: "users",
      where: {
        email: {
          equals: email,
        },
      },
    });

    if (users.length === 0) {
      return res.status(404).json({ code: "NOT_FOUND" });
    }

    // Generate a password reset token
    const user = users[0];
    const resetToken = await payload.forgotPassword({
      collection: "users",
      data: {
        email,
      },
    });

    return res.json({ success: true, message: "Password reset email sent" });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}

const resetPassword = async (req: Request, res: Response) => {
  const { token, password } = req.body;
  const payload = await getPayloadClient();

  if (!token || !password) {
    return res.status(400).json({
      success: false,
      error: "Token or password not received",
    });
  }

  try {
    await payload.resetPassword({
      collection: "users",
      data: {
        token,
        password,
      },
      overrideAccess: true
    });

    return res.json({ success: true, message: "Password reset successfully" });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
};

const checkUsername = async (req: Request, res: Response) => {
  const { user_name } = req.body;
  const payload = await getPayloadClient();

  if (!user_name) {
    return res.status(200).send({
      success: false,
      message: "Username not received",
    });
  }

  try {
    // check if user already exists
    const { docs: users } = await payload.find({
      collection: "users",
      where: {
        user_name: {
          equals: user_name,
        },
      },
    });

    if (users.length !== 0) {
      return res
        .status(200)
        .send({ success: false, message: "username already exists" });
    } else {
      return res.status(201).send({ success: true, message: "username doest not exists" });
    }
  } catch (e) {
    console.log("Error in create userRoute.ts", e.message);
    return res
      .status(500)
      .send({ success: false, message: "Internal Server Error" });
  }
};


router.post("/create", create);
router.post("/verify-email/:token", verifyEmail);
router.post("/signin", signIn);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/check-username", checkUsername);

export default router;
