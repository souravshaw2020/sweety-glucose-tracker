import { useState } from "react";

import { Link, NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  ChartNoAxesCombined,
  LogOut,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import Logo from "../common/Logo";

import useAuth from "../../hooks/useAuth";

import getErrorMessage from "../../utils/getErrorMessage";

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Reports",
    path: "/reports",
    icon: ChartNoAxesCombined,
  },
];

const Navbar = () => {
  const { user, logout } = useAuth();

  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await logout();

      toast.success("Logged out successfully.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header
      className="sticky top-0 z-30
      border-b border-slate-200
      bg-white/95 backdrop-blur-md"
    >
      <div
        className="mx-auto max-w-7xl
        px-4 sm:px-8"
      >
        <div
          className="flex flex-wrap
          items-center justify-between
          gap-4 py-4"
        >
          <Link to="/dashboard">
            <Logo />
          </Link>

          {/* Navigation */}
          <nav
            className="order-3 flex w-full
            items-center gap-2 rounded-xl
            bg-slate-100 p-1
            md:order-none md:w-auto"
          >
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex flex-1 items-center
                    justify-center gap-2
                    rounded-lg px-5 py-2.5
                    text-sm font-medium
                    transition-all ${
                      isActive
                        ? "bg-white text-primary-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`
                  }
                >
                  <Icon size={18} />

                  {item.name}
                </NavLink>
              );
            })}
          </nav>

          {/* Profile and logout */}
          <div className="flex items-center gap-4">
            <div
              className="hidden items-center
              gap-3 lg:flex"
            >
              <div
                className="flex h-10 w-10
                items-center justify-center
                rounded-full bg-primary-100
                font-semibold text-primary-800"
              >
                {user?.name?.charAt(0).toUpperCase()}
              </div>

              <div>
                <p
                  className="max-w-36 truncate
                  text-sm font-semibold
                  text-slate-800"
                >
                  {user?.name}
                </p>

                <p
                  className="max-w-44 truncate
                  text-xs text-slate-500"
                >
                  {user?.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2
              rounded-lg px-3 py-2
              text-sm font-medium text-slate-600
              hover:bg-red-50 hover:text-red-600"
            >
              {loggingOut ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <LogOut size={18} />
              )}
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
