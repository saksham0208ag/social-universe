
import { useState } from "react";
import { NavLink } from "react-router-dom";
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
} from "lucide-react";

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

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
      isActive
        ? "bg-violet-600/15 text-violet-400"
        : "text-gray-400 hover:text-white hover:bg-white/5"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090b]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between">

          <NavLink to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center">
              <Globe2 size={23} />
            </div>

            <span className="text-lg sm:text-xl font-bold">
              SOCIAL<span className="text-violet-500">UNIVERSE</span>
            </span>
          </NavLink>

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

          <div className="hidden lg:block">
            <button className="primary-button px-5 py-2.5 rounded-xl text-sm font-semibold">
              Get Started
            </button>
          </div>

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

      {menuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#111114] px-6 py-5">
          <nav className="flex flex-col gap-2">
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
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
