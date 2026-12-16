import {
  Activity,
  CalendarDays,
  ChartNoAxesCombined,
  ShieldCheck,
} from "lucide-react";

import Logo from "../components/common/Logo";

const features = [
  {
    icon: Activity,
    title: "Daily glucose tracking",
    description: "Record up to four readings every day.",
  },
  {
    icon: CalendarDays,
    title: "Your reading history",
    description: "Review your readings for any recorded date.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Simple reports",
    description: "View daily and monthly glucose summaries.",
  },
];

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      {/* Branding section */}
      <section
        className="relative hidden overflow-hidden
        bg-gradient-to-br from-primary-900
        via-primary-800 to-primary-700
        p-12 text-white lg:flex lg:flex-col
        lg:justify-between xl:p-16"
      >
        {/* Decorative background */}
        <div
          className="absolute -right-32 -top-32
          h-96 w-96 rounded-full
          bg-white/5"
        />

        <div
          className="absolute -bottom-36 -left-24
          h-96 w-96 rounded-full
          border-[60px] border-white/5"
        />

        <div className="relative z-10">
          <Logo light />
        </div>

        <div className="relative z-10 max-w-lg">
          <p
            className="mb-5 text-xs font-semibold
            uppercase tracking-[0.25em]
            text-teal-200"
          >
            Blood glucose tracker
          </p>

          <h1
            className="text-4xl font-bold
            leading-tight tracking-tight
            xl:text-5xl"
          >
            Your daily readings,
            <br />
            <span className="text-teal-200">all in one place.</span>
          </h1>

          <p
            className="mt-6 text-base
            leading-7 text-teal-50/80"
          >
            Keep a record of your blood glucose readings and review your history
            whenever you need it.
          </p>

          <div className="mt-10 space-y-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-start gap-4">
                <div
                  className="flex h-11 w-11
                    shrink-0 items-center
                    justify-center rounded-xl
                    bg-white/10"
                >
                  <Icon size={21} />
                </div>

                <div>
                  <h3 className="font-semibold">{title}</h3>

                  <p
                    className="mt-1 text-sm
                      text-teal-100"
                  >
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="relative z-10 flex
          items-center gap-2 text-sm
          text-teal-100"
        >
          <ShieldCheck size={18} />
          Your readings are linked to your account.
        </div>
      </section>

      {/* Form section */}
      <section
        className="flex min-h-screen items-center
        justify-center px-6 py-10
        sm:px-12 lg:px-16"
      >
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>

          <div className="mb-8">
            <h2
              className="text-3xl font-bold
              tracking-tight text-slate-900"
            >
              {title}
            </h2>

            <p className="mt-2 text-slate-500">{subtitle}</p>
          </div>

          {children}

          <p
            className="mt-10 text-center
            text-xs text-slate-400"
          >
            © {new Date().getFullYear()} Sweety
          </p>
        </div>
      </section>
    </main>
  );
};

export default AuthLayout;
