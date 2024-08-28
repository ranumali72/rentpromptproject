import payload from "payload";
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
        coinBalance: 25,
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

    const req = await fetch(`${process.env.PAYLOAD_PUBLIC_SERVER_URL}/api/users/verify/${token}`, {
      method: "POST", 
      // credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await req.json();
    const status = req.ok;

    return res.json({ success: true, message: "Verified", user, status})
  } catch (err) {
    return res.json({ code: "UNAUTHORIZED", error: err.message });
  }
    // const isVerified = await payload.verifyEmail({
    //   collection: "users",
    //   token,
    // });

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

    // Send the password reset email
    const resetLink = `${process.env.NEXT_PUBLIC_SERVER_URL}/reset-password?token=${resetToken}`;
    await payload.sendEmail({
      from: "business@rentprompts.com",
      to: email,
      subject: "Password Reset Request",
      html: `Click <a href="${resetLink}">here</a> to reset your password.`,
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
      overrideAccess: false
    });

    return res.json({ success: true, message: "Password reset successfully" });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
};


router.post("/create", create);
router.post("/verify-email/:token", verifyEmail);
router.post("/signin", signIn);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
