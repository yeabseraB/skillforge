import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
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

// Only lets logged-in users (those with a saved token) see the page.
const ProtectedRoute = ({ children }) =>
  localStorage.getItem("token") ? children : <Navigate to="/login" replace />;

const AppLayout = () => {
  const location = useLocation();

  const isRegisterPage = location.pathname === "/register";
  const isLoginPage = location.pathname === "/login";

  return (
    <>
      {!isRegisterPage && !isLoginPage && <Navbar />}

      <Routes>
       <Route path="/assessment" element={<Assessment />} />
<Route path="/assessment/:skillId" element={<Assessment />} />

        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/skills" element={<ProtectedRoute><Skills /></ProtectedRoute>} />
        <Route path="/assessment" element={<ProtectedRoute><Assessment /></ProtectedRoute>} />
        <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/skills/:id" element={<ProtectedRoute><SkillDetails /></ProtectedRoute>} />
        <Route path="/skillDetails" element={<Navigate to="/skills" replace />} />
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