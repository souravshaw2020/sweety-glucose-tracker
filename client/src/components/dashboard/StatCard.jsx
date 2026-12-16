const StatCard = ({
  title,
  value,
  unit,
  icon: Icon,
  iconClassName,
  loading,
}) => {
  return (
    <article
      className="rounded-2xl border
      border-slate-200 bg-white
      p-5 shadow-sm transition-shadow
      hover:shadow-md sm:p-6"
    >
      <div
        className="mb-5 flex items-center
        justify-between gap-2"
      >
        <p
          className="text-sm font-medium
          text-slate-500"
        >
          {title}
        </p>

        <div
          className={`flex h-10 w-10
          shrink-0 items-center
          justify-center rounded-xl
          ${iconClassName}`}
        >
          <Icon size={21} />
        </div>
      </div>

      {loading ? (
        <div
          className="h-9 w-24 animate-pulse
          rounded-lg bg-slate-100"
        />
      ) : (
        <div className="flex flex-wrap items-baseline gap-2">
          <span
            className="text-3xl font-bold
            tracking-tight text-slate-900"
          >
            {value ?? "—"}
          </span>

          <span className="text-sm text-slate-500">{unit}</span>
        </div>
      )}
    </article>
  );
};

export default StatCard;
