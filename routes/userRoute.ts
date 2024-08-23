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
        coinBalance: 0,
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
  const { email } = req.body;

  console.log("yaha aaya ky?")

  const payload = await getPayloadClient();

  // const isVerified = await payload.update({
  //   collection: "users",
  //   where: { 
  //   _verificationToken: {
  //     equals: token
  //   }
  //   },
  //   data: {
  //   _verified: true,
  //   }
  // });

  const user = await payload.find({
    collection: 'users',
    where: {
      email: {
        equals: email
      }
    }
  });

  console.log("user:", user)
  
  if (user.docs.length > 0) {
    const userId = user.docs[0].id; // Get the user ID from the first result
    console.log("userId:", userId)
  
    // Update the user to set _verified to true
    const isVerified = await payload.update({
      collection: 'users',
      id: userId, // Use the found user's ID to update
      data: {
        _verified: true
      }
    });

    console.log("isVerified:", isVerified)

  if (!isVerified) return res.json({ code: "UNAUTHORIZED" });

  return res.json({isVerified});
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
router.post("/verify-email", verifyEmail);
router.post("/signin", signIn);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
