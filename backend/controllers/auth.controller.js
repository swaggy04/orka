import { app } from "../config/firebase.js";
import { getAuth } from "firebase-admin/auth";
import User from "../models/user.model.js";
import jwt from "jsonwebtoken"
export const login = async (req, res) => {
  try {
    const { token:firebasetoken } = req.body;
    if (!firebasetoken) {
      return res.status(400).json({
        message: "token not found",
      });
    }

    const decoded = await getAuth(app).verifyIdToken(firebasetoken);

    const user = await User.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      {
        $set: {
          name: decoded.name,
          email: decoded.email,
          profilePicture: decoded.picture,
        },
        $setOnInsert: {
          firebaseUid: decoded.uid,
        },
      },
      {
        upsert: true,
        returnDocument: "after",
      },
    );

    const token= await jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:"7d"})

  } catch (error) {}
};
