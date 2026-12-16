import { Droplets } from "lucide-react";

const Logo = ({ light = false }) => {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-11 w-11 items-center
        justify-center rounded-2xl ${
          light ? "bg-white/15 text-white" : "bg-primary-700 text-white"
        }`}
      >
        <Droplets size={25} strokeWidth={2.2} />
      </div>

      <span
        className={`text-2xl font-bold tracking-tight ${
          light ? "text-white" : "text-slate-900"
        }`}
      >
        Sweety
      </span>
    </div>
  );
};

export default Logo;
