import { FcGoogle } from "react-icons/fc";

import { cn } from "@/lib/utils";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "@/firebase";
import { login } from "@/features/auth";
import { useDispatch } from "react-redux";
import { setUserData } from "@/redux/userSlice";

export function LoginForm({ className, ...props }) {


const dispatch = useDispatch()
const handleGoogleLogin=async ()=>{
  try {
    const result=await signInWithPopup(auth,googleProvider)
    const token = await result.user.getIdToken()
    const data = await login(token)
    if (data) {
      dispatch(setUserData(data))
    }
  } catch (error) {
    console.log(error)
  }
}

  return (
    <div
      className={cn(
        "w-full max-w-md rounded-3xl border border-neutral-800 bg-neutral-900 px-6 py-10 text-center shadow-2xl sm:px-10",
        className,
      )}
      {...props}
    >
      <h1 className="text-2xl font-semibold tracking-tight text-white">Welcome To Orka</h1>
      <p className="mt-2 text-sm text-neutral-400">Sign in to build and manage your AI agents.</p>

      <button
        type="button"
        onClick={handleGoogleLogin}
        className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white text-base font-medium text-neutral-900 shadow-sm transition-colors hover:bg-neutral-100"
      >
        <FcGoogle className="size-5" />
        Login with Google
      </button>
    </div>
  );
}
