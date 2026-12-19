import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Skills from "./pages/Skills";
import Assessment from "./pages/Assessment";
import Projects from "./pages/Projects";
import Profile from "./pages/Profile";
import SkillDetails from "./pages/SkillDetails";
import Register from "./pages/Register";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";

const AppLayout = () => {
  const location = useLocation();

  const isRegisterPage = location.pathname === "/register";
  const isLoginPage = location.pathname === "/login";

  return (
    <>
      {!isRegisterPage && !isLoginPage && <Navbar />}

      <Routes>
        <Route path="/register" element={<Register />} />\n        <Route path="/login" element={<Login />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/assessment" element={<Assessment />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/skillDetails" element={<SkillDetails />} />
      </Routes>
    </>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
};

export default App;
