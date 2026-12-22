
import { Link, NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
        return null;
    }
}

const Navbar = () => {
    const navigate = useNavigate();
    const user = getStoredUser();
    const loggedIn = Boolean(localStorage.getItem("token"));
    const name = user?.name || "Profile";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const getInitial = name.charAt(0).toUpperCase();

    return (
        <nav className="navbar">
            <div className="navbar-container">

                <Link to="/dashboard" className="navbar-logo">
                    <span className="logo-icon">S</span>
                    <span>Skill<span className="logo-accent">Forge</span></span>
                </Link>

                {loggedIn && (
                    <div className="navbar-links">
                        <NavLink to="/dashboard">Dashboard</NavLink>
                        <NavLink to="/skills">My Skills</NavLink>
                        <NavLink to="/assessment">Assessment</NavLink>
                        <NavLink to="/projects">Projects</NavLink>
                    </div>
                )}

                <div className="navbar-actions">
                    {loggedIn ? (
                        <>
                            <NavLink
                                to="/profile"
                                className="navbar-profile"
                            >
                                <span className="profile-avatar">
                                    {getInitial}
                                </span>
                                <span className="profile-name">{name}</span>
                            </NavLink>

                            <button
                                type="button"
                                className="navbar-logout"
                                onClick={handleLogout}
                            >
                                Log out
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" className="navbar-login">
                                Log in
                            </NavLink>
                            <Link to="/register" className="navbar-signup">
                                Get started
                            </Link>
                        </>
                    )}
                </div>

            </div>
        </nav>
    );
};

export default Navbar;
