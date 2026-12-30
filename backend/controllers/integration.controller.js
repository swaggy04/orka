import { googleOAuthClient, scopes } from "../config/googleOAuth.js";
import jwt from "jsonwebtoken";
export const connectGoogle = async (req, res) => {
  try {
    const userId = req.user._id;
    const state = jwt.sign(
      {
        userId,
        purpose: "google-oauth",
      },
      process.env.JWT_SECRET,
      { expiresIn: "10m" },
    );
    const url = googleOAuthClient.generateAuthUrl({
      access_type: "offline",
      scope: scopes,
      state,
    });
    return res.status(200).json({
      success:"true",
      url
    })
  } catch (error) {
    return res.status(500).json({
      success:"false",
      message:`connect google error ${error}`
    })
  }
};
