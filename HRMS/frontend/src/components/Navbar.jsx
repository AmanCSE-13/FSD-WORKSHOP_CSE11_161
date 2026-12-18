import { Link, NavLink } from "react-router-dom";
import { Building2, UserPlus, Users } from "lucide-react";

export default function Navbar() {
    const navLinkClass = ({ isActive }) =>
        `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
            isActive
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`;

    return (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
                <Link to="/employees" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                        <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-lg font-bold tracking-tight text-slate-900">HRMS</span>
                            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
                                Module 2
                            </span>
                        </div>
                        <p className="text-xs text-slate-500">Employee Management System</p>
                    </div>
                </Link>

                <nav className="flex items-center gap-2">
                    <NavLink to="/employees" end className={navLinkClass}>
                        <Users className="h-4 w-4" />
                        <span className="hidden sm:inline">Employees</span>
                    </NavLink>
                    <NavLink
                        to="/employees/new"
                        className={({ isActive }) =>
                            `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                                isActive
                                    ? "bg-indigo-700 text-white"
                                    : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
                            }`
                        }
                    >
                        <UserPlus className="h-4 w-4" />
                        <span>Add Employee</span>
                    </NavLink>
                </nav>
            </div>
        </header>
    );
}
