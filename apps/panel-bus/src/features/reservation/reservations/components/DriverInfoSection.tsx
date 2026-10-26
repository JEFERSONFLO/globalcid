import { CalendarDays, Mail, Phone, UserRound } from "lucide-react";
import type { Driver } from "../types/driver.type";

interface DriverInfoSectionProps {
  driver: Driver;
  formatDate: (dateString: string) => string;
}

export const DriverInfoSection = ({ driver, formatDate }: DriverInfoSectionProps) => {
  const statusClass =
    driver.status === "Approved"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : driver.status === "Rejected"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-amber-200 bg-amber-50 text-amber-700";

  return (
    <section className="space-y-6 p-4 sm:p-6" aria-label="Información del conductor">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-slate-500">
          {driver.avatar ? (
            <img src={driver.avatar} alt="Avatar del conductor" className="h-full w-full object-cover" />
          ) : (
            <UserRound size={32} aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-slate-900">
            {driver.user.first_name} {driver.user.last_name}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-sm italic text-slate-500">@{driver.alias}</span>
            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">Conductor</span>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClass}`}>
              {driver.status || "Approved"}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700"><Mail size={18} aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">Email</p>
            <p className="break-words font-medium text-slate-900">{driver.user.account.email}</p>
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700"><Phone size={18} aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">Teléfono</p>
            <p className="font-medium text-slate-900">{driver.user.account.phone}</p>
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><CalendarDays size={18} aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500">Fecha de registro</p>
            <p className="font-medium text-slate-900">{formatDate(driver.createdAt)}</p>
          </div>
        </div>
      </div>
    </section>
  );
};
