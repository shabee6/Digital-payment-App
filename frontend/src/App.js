import React, { useState, useEffect, useRef } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/home";
import Transaction from "./pages/transation";

function App() {
  const [menuOpen, setMenuOpen] = useState(false);       // mobile nav
  const [userMenuOpen, setUserMenuOpen] = useState(false); // user dropdown
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const userMenuRef = useRef(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
  }, []);

  // close user dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setUserMenuOpen(false);
    navigate("/");
  };

  return (
    <div>
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          {!user && (
            <Link to="/" className="text-2xl font-bold tracking-wide">
                Pay<span className="text-yellow-300">Z</span>
            </Link>
            )}

          {/* Desktop Links */}
          <div className={`hidden md:flex items-center ${
                user ? "flex-1 justify-end" : "space-x-6"
            }`}>
            {user ? (
              <>

                {/* User Menu */}
                <div className="relative inline-block text-right" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen((v) => !v)}
                    onKeyDown={(e) => e.key === "Escape" && setUserMenuOpen(false)}
                    className="flex items-center gap-2 focus:outline-none hover:text-yellow-300"
                    aria-haspopup="menu"
                    aria-expanded={userMenuOpen}
                  >
                    {/* Simple avatar circle (no external icon dep) */}
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-5 w-5"
                      >
                        <path d="M12 12c2.761 0 5-2.686 5-6s-2.239-6-5-6-5 2.686-5 6 2.239 6 5 6Zm0 2c-4.418 0-8 2.239-8 5v1h16v-1c0-2.761-3.582-5-8-5Z" />
                      </svg>
                    </span>
                    <span className="hidden sm:inline">{user.email}</span>
                    <svg
                      className={`h-4 w-4 transition-transform ${userMenuOpen ? "rotate-180" : ""}`}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.25 8.29a.75.75 0 01-.02-1.08z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  {userMenuOpen && (
                    <div
                        role="menu"
                        className="absolute mt-2 right-0 min-w-[10rem] rounded-lg bg-white text-gray-800 shadow-lg ring-1 ring-black/5 z-50
                                transform origin-top-right animate-[fadeIn_.15s_ease-out]"
                        style={{ left: "auto" }}
                    >
                        <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                        role="menuitem"
                        >
                        Logout
                        </button>
                    </div>
                    )}

                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-yellow-300">
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-yellow-400 text-gray-900 px-4 py-2 rounded-lg font-semibold hover:bg-yellow-500 transition"
                >
                  Signup
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden focus:outline-none"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {/* Hamburger */}
            <span className="block h-0.5 w-6 bg-white mb-1"></span>
            <span className="block h-0.5 w-6 bg-white mb-1"></span>
            <span className="block h-0.5 w-6 bg-white"></span>
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-purple-700 px-6 py-4 space-y-3">
            {user ? (
              <>
                <Link
                  to="/transaction"
                  className="block hover:text-yellow-300"
                  onClick={() => setMenuOpen(false)}
                >
                  Home
                </Link>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    handleLogout();
                  }}
                  className="block w-full text-left hover:text-yellow-300"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block hover:text-yellow-300"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="block bg-yellow-400 text-gray-900 px-4 py-2 rounded-lg font-semibold hover:bg-yellow-500 transition"
                  onClick={() => setMenuOpen(false)}
                >
                  Signup
                </Link>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Routes */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/transaction" element={<Transaction />} />
      </Routes>
    </div>
  );
}

export default App;
