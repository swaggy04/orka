import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import Login from "./pages/Login";
import { me } from "./features/auth";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "./redux/userSlice";
import Home from "./pages/Home";
import Agents from "./pages/Agents";
import Integrations from "./pages/Integrations";
import CreateAgents from "./pages/CreateAgents";

function App() {
  const dispatch = useDispatch();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await me();
        dispatch(setUserData(data ?? null));
      } catch (error) {
        console.log(error);
      } finally {
        setIsCheckingAuth(false);
      }
    };
    fetchUser();
  }, [dispatch]);

  const { userData } = useSelector((state) => state.user);

  if (isCheckingAuth) {
    return (
      <div className="flex h-dvh items-center justify-center bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,#111113_0%,#070708_55%,#000000_100%)] text-zinc-400">
        <div className="flex items-center gap-2 text-sm">
          <LoaderCircle size={18} className="animate-spin" />
          Checking your session...
        </div>
      </div>
    );
  }

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={userData ? <Navigate to={"/"} /> : <Login />} />
          <Route path="/" element={userData ? <Home /> : <Navigate to={"/login"} />} />
          <Route path="/agents" element={userData ? <Agents /> : <Navigate to={"/login"} />} />
          <Route path="/integrations" element={userData ? <Integrations /> : <Navigate to={"/login"} />} />
          <Route path="/agents/new" element={userData ? <CreateAgents /> : <Navigate to={"/login"} />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
