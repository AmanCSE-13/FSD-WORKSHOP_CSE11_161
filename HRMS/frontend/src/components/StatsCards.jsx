import { Building2, UserCheck, Users, UserX } from "lucide-react";

export default function StatsCards({ stats }) {
    const cards = [
        {
            label: "Total Employees",
            value: stats?.total ?? 0,
            icon: Users,
            accent: "bg-indigo-50 text-indigo-600",
        },
        {
            label: "Active Employees",
            value: stats?.active ?? 0,
            icon: UserCheck,
            accent: "bg-emerald-50 text-emerald-600",
        },
        {
            label: "Inactive Employees",
            value: stats?.inactive ?? 0,
            icon: UserX,
            accent: "bg-rose-50 text-rose-600",
        },
        {
            label: "Active Departments",
            value: stats?.departments?.length ?? 0,
            icon: Building2,
            accent: "bg-amber-50 text-amber-600",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => {
                const Icon = card.icon;
                return (
                    <div
                        key={card.label}
                        className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                        <div>
                            <p className="text-sm font-medium text-slate-500">{card.label}</p>
                            <p className="mt-1 text-2xl font-bold text-slate-900">{card.value}</p>
                        </div>
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}>
                            <Icon className="h-5 w-5" />
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
