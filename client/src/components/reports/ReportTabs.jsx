import { CalendarDays, CalendarRange, CalendarClock } from "lucide-react";

import { REPORT_TABS } from "../../utils/constants";

const tabIcons = {
  daily: CalendarDays,
  mtd: CalendarRange,
  monthly: CalendarClock,
};

const ReportTabs = ({ activeTab, onTabChange }) => {
  return (
    <div
      role="group"
      aria-label="Report period"
      className="mb-7 grid grid-cols-3
      gap-1 rounded-2xl border
      border-slate-200 bg-white
      p-1.5 shadow-sm"
    >
      {REPORT_TABS.map((tab) => {
        const Icon = tabIcons[tab.id];

        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center
            justify-center gap-2
            rounded-xl px-2 py-3
            text-xs font-semibold
            transition-all sm:px-5
            sm:py-4 sm:text-sm ${
              isActive
                ? "bg-primary-700 text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Icon size={19} className="hidden sm:block" />

            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export default ReportTabs;
