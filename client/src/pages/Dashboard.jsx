import { useState } from "react";

import { LogOut, UserRound, Mail, CalendarDays, Activity } from "lucide-react";

import toast from "react-hot-toast";

import Logo from "../components/common/Logo";

import useAuth from "../hooks/useAuth";

import getErrorMessage from "../utils/getErrorMessage";

const Dashboard = () => {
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

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <header
        className="border-b border-slate-200
        bg-white"
      >
        <nav
          className="mx-auto flex max-w-7xl
          items-center justify-between
          px-5 py-4 sm:px-8"
        >
          <Logo />

          <div className="flex items-center gap-5">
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

              <span
                className="text-sm font-medium
                text-slate-700"
              >
                {user?.name}
              </span>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex items-center gap-2
              rounded-lg px-3 py-2 text-sm
              font-medium text-slate-600
              hover:bg-red-50 hover:text-red-600
              disabled:opacity-50"
            >
              <LogOut size={18} />

              {loggingOut ? "Signing out..." : "Logout"}
            </button>
          </div>
        </nav>
      </header>

      {/* Dashboard content */}
      <main
        className="mx-auto max-w-7xl
        px-5 py-10 sm:px-8"
      >
        <div className="mb-8">
          <div
            className="mb-3 flex items-center
            gap-2 text-sm text-slate-500"
          >
            <CalendarDays size={17} />

            {today}
          </div>

          <h1
            className="text-3xl font-bold
            tracking-tight text-slate-900"
          >
            Welcome, {user?.name?.split(" ")[0]}!
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your blood glucose readings and review your daily reports.
          </p>
        </div>

        <section
          className="grid gap-6
          lg:grid-cols-2"
        >
          {/* Account details */}
          <div className="card">
            <h2
              className="mb-5 text-lg
              font-semibold text-slate-900"
            >
              Account details
            </h2>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <UserRound size={20} className="text-primary-700" />

                <div>
                  <p className="text-xs text-slate-500">Full name</p>

                  <p className="font-medium">{user?.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail size={20} className="shrink-0 text-primary-700" />

                <div className="min-w-0">
                  <p className="text-xs text-slate-500">Email address</p>

                  <p className="break-all font-medium">{user?.email}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Initial tracker section */}
          <div
            className="rounded-2xl
            bg-primary-800 p-6 text-white"
          >
            <div
              className="mb-5 flex h-12 w-12
              items-center justify-center
              rounded-xl bg-white/10"
            >
              <Activity size={25} />
            </div>

            <h2 className="text-xl font-semibold">Blood glucose tracker</h2>

            <p
              className="mt-3 text-sm
              leading-6 text-teal-100"
            >
              Your daily log supports four slots, from morning fasting through
              after dinner.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
