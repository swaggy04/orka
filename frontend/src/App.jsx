import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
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

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await me();
        dispatch(setUserData(data));
        console.log(data);
      } catch (error) {
        console.log(error);
      }
    };
    fetchUser();
  }, [dispatch]);

  const { userData } = useSelector((state) => state.user);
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
