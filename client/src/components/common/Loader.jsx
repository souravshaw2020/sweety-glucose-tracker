import { LoaderCircle } from "lucide-react";

const Loader = ({ message = "Loading your account..." }) => {
  return (
    <div
      role="status"
      className="flex min-h-screen flex-col
      items-center justify-center gap-4
      bg-slate-50"
    >
      <LoaderCircle size={40} className="animate-spin text-primary-700" />

      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
};

export default Loader;
