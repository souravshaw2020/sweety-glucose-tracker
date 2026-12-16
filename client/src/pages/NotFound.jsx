import { Link } from "react-router-dom";

import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  return (
    <main
      className="flex min-h-screen
      items-center justify-center
      bg-slate-50 px-6"
    >
      <div className="text-center">
        <h1
          className="text-8xl font-bold
          text-primary-700"
        >
          404
        </h1>

        <h2
          className="mt-5 text-2xl
          font-semibold text-slate-900"
        >
          Page not found
        </h2>

        <p className="mt-3 text-slate-500">
          The page you are looking for does not exist.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex
          items-center gap-2 rounded-xl
          bg-primary-700 px-6 py-3
          text-sm font-medium text-white
          hover:bg-primary-800"
        >
          <ArrowLeft size={18} />
          Back to home
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
