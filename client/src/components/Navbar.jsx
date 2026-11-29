
import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Globe2,
  House,
  Compass,
  Zap,
  Users,
  MessageCircle,
  UserCircle,
  Menu,
  X,
  LogIn,
  UserPlus,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
  { name: "Home", path: "/", icon: House },
  { name: "Explore", path: "/explore", icon: Compass },
  { name: "The Unplanned", path: "/unplanned", icon: Zap },
  { name: "Communities", path: "/communities", icon: Users },
  { name: "Chats", path: "/chats", icon: MessageCircle },
  { name: "Social Passport", path: "/profile", icon: UserCircle },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
      isActive
        ? "bg-violet-600/15 text-violet-400"
        : "text-gray-400 hover:text-white hover:bg-white/5"
    }`;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090b]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between">

          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center">
              <Globe2 size={23} />
            </div>

            <span className="text-lg sm:text-xl font-bold">
              SOCIAL<span className="text-violet-500">UNIVERSE</span>
            </span>
          </NavLink>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={linkClasses}
                >
                  <Icon size={17} />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>

          {/* Desktop authentication section */}
          <div className="hidden lg:flex items-center gap-3">

            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition"
                >
                  <LogIn size={17} />
                  Login
                </Link>

                <Link
                  to="/register"
                  className="primary-button flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
                >
                  <UserPlus size={17} />
                  Get Started
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition"
                >
                  <UserCircle size={20} className="text-violet-400" />
                  {user?.name || "My Profile"}
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            )}

          </div>

          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 text-gray-300"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>

        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#111114] px-6 py-5">
          <nav className="flex flex-col gap-2">

            {/* Navigation links */}
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={linkClasses}
                >
                  <Icon size={18} />
                  {item.name}
                </NavLink>
              );
            })}

            <div className="border-t border-white/10 my-3" />

            {/* Mobile authentication links */}
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-white/5"
                >
                  <LogIn size={18} />
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-violet-600 text-white font-semibold"
                >
                  <UserPlus size={18} />
                  Get Started
                </Link>
              </>
            ) : (
              <>
                <div className="px-4 py-2 text-sm text-violet-400">
                  Welcome, {user?.name || "User"}
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-red-500/10 hover:text-red-400 text-left"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            )}

          </nav>
        </div>
      )}

    </header>
  );
}

export default Navbar;
