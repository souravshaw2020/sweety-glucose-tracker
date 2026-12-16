import { useState } from "react";

import { Link } from "react-router-dom";

import { LogOut, LoaderCircle } from "lucide-react";

import toast from "react-hot-toast";

import Logo from "../common/Logo";

import useAuth from "../../hooks/useAuth";

import getErrorMessage from "../../utils/getErrorMessage";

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
      <nav
        className="mx-auto flex max-w-7xl
        items-center justify-between
        gap-4 px-4 py-4 sm:px-8"
      >
        <Link to="/dashboard">
          <Logo />
        </Link>

        <div className="flex items-center gap-4">
          <div
            className="hidden items-center
            gap-3 sm:flex"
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
                className="max-w-40 truncate
                text-sm font-semibold
                text-slate-800"
              >
                {user?.name}
              </p>

              <p
                className="max-w-48 truncate
                text-xs text-slate-500"
              >
                {user?.email}
              </p>
            </div>
          </div>

          <div
            className="hidden h-8 w-px
            bg-slate-200 sm:block"
          />

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center
            gap-2 rounded-xl px-3 py-2
            text-sm font-medium
            text-slate-600
            hover:bg-red-50
            hover:text-red-600"
          >
            {loggingOut ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <LogOut size={18} />
            )}
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
