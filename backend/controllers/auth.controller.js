import { app } from "../config/firebase.js"
import { getAuth } from "firebase-admin/auth"
import User from "../models/user.model.js"
export const login = async (req, res) => {
    try {
        const { token } = req.body
        if (!token) {
            return res.status(400).json({
                message: "token not found"
            })
        }

        const decoded = await getAuth(app).verifyIdToken(token)

        const user = await User.findOneAndUpdate(
            { firebaseUid: decoded.uid },
            {
                $set: {
                    name:decoded.name,
                    email:decoded.email,
                    profilePicture:decoded.picture
                },
                $setOnInsert:{
                    firebaseUid:decoded.uid
                }
             }
        )
    }catch(error){

    } 
  }    