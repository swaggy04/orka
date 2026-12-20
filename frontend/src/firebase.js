// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "orka-206a0.firebaseapp.com",
  projectId: "orka-206a0",
  storageBucket: "orka-206a0.firebasestorage.app",
  messagingSenderId: "1025797549880",
  appId: "1:1025797549880:web:24359c05b60fc1dc609bcd"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()