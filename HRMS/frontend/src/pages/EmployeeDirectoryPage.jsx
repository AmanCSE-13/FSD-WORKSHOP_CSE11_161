import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Briefcase,
    Eye,
    Filter,
    Mail,
    Pencil,
    Phone,
    RefreshCw,
    Search,
    Trash2,
    UserPlus,
} from "lucide-react";
import {
    deleteEmployee,
    getEmployees,
    updateEmployeeStatus,
} from "../services/api";
import {
    DEPARTMENT_BADGE_STYLES,
    DEPARTMENTS,
    formatDate,
    formatSalary,
    getInitials,
} from "../constants/employeeConfig";
import StatsCards from "../components/StatsCards";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";

export default function EmployeeDirectoryPage({ onNotify }) {
    const [employees, setEmployees] = useState([]);
    const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0, departments: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [department, setDepartment] = useState("All");
    const [status, setStatus] = useState("All");
    const [sort, setSort] = useState("newest");

    const [employeeToDelete, setEmployeeToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [togglingId, setTogglingId] = useState("");

    const loadEmployees = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const result = await getEmployees({ search, department, status, sort });
            setEmployees(result.data || []);
            setStats(result.stats || { total: 0, active: 0, inactive: 0, departments: [] });
        } catch (err) {
            setError(err.response?.data?.message || "Could not load employee records. Check if backend is running.");
        } finally {
            setLoading(false);
        }
    }, [search, department, status, sort]);

    useEffect(() => {
        const timer = setTimeout(() => {
            loadEmployees();
        }, 250);
        return () => clearTimeout(timer);
    }, [loadEmployees]);

    const handleResetFilters = () => {
        setSearch("");
        setDepartment("All");
        setStatus("All");
        setSort("newest");
    };

    const handleToggleStatus = async (emp) => {
        const nextStatus = emp.status === "Active" ? "Inactive" : "Active";
        try {
            setTogglingId(emp._id);
            await updateEmployeeStatus(emp._id, nextStatus);
            onNotify?.("success", `${emp.name} marked as ${nextStatus}`);
            await loadEmployees();
        } catch (err) {
            onNotify?.("error", err.response?.data?.message || "Failed to update status");
        } finally {
            setTogglingId("");
        }
    };

    const handleConfirmDelete = async () => {
        if (!employeeToDelete) return;
        try {
            setIsDeleting(true);
            await deleteEmployee(employeeToDelete._id);
            onNotify?.("success", `${employeeToDelete.name} removed from directory`);
            setEmployeeToDelete(null);
            await loadEmployees();
        } catch (err) {
            onNotify?.("error", err.response?.data?.message || "Failed to delete employee");
        } finally {
            setIsDeleting(false);
        }
    };

    const hasActiveFilters = search.trim() !== "" || department !== "All" || status !== "All" || sort !== "newest";

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Employee Directory</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage employee records, assign departments & designations, and track active/inactive status.
                    </p>
                </div>
                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={loadEmployees}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                        <span>Refresh</span>
                    </button>
                    <Link
                        to="/employees/new"
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                    >
                        <UserPlus className="h-4 w-4" />
                        <span>Add Employee</span>
                    </Link>
                </div>
            </div>

            {/* Stats Overview */}
            <StatsCards stats={stats} />

            {/* Search & Filters */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                    <div className="relative md:col-span-5">
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, ID, email, phone, or designation..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </div>

                    <div className="md:col-span-3">
                        <div className="relative">
                            <Filter className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <select
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-9 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                            >
                                <option value="All">All Departments</option>
                                {DEPARTMENTS.map((dept) => (
                                    <option key={dept} value={dept}>
                                        {dept}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="md:col-span-2">
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        >
                            <option value="All">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>

                    <div className="md:col-span-2">
                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest Joining</option>
                            <option value="name_asc">Name (A-Z)</option>
                            <option value="name_desc">Name (Z-A)</option>
                            <option value="salary_desc">Salary (High-Low)</option>
                            <option value="salary_asc">Salary (Low-High)</option>
                        </select>
                    </div>
                </div>

                {hasActiveFilters && (
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                        <span>Showing {employees.length} matching employee(s)</span>
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            Clear all filters
                        </button>
                    </div>
                )}
            </div>

            {/* Error State */}
            {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                    {error}
                </div>
            )}

            {/* Employee Table / Empty State */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                        <RefreshCw className="h-7 w-7 animate-spin text-indigo-600" />
                        <p className="mt-3 text-sm font-medium">Loading employees...</p>
                    </div>
                ) : employees.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                            <Briefcase className="h-7 w-7" />
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-slate-900">
                            {hasActiveFilters ? "No matching employees found" : "No employees added yet"}
                        </h3>
                        <p className="mt-1 max-w-sm text-sm text-slate-500">
                            {hasActiveFilters
                                ? "Try adjusting your search query or department/status filters."
                                : "Start building your organization directory by adding your first employee."}
                        </p>
                        {hasActiveFilters ? (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="mt-5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Reset Filters
                            </button>
                        ) : (
                            <Link
                                to="/employees/new"
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                            >
                                <UserPlus className="h-4 w-4" />
                                <span>Add First Employee</span>
                            </Link>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full border-collapse text-left">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                                        <th className="px-5 py-3.5">Employee</th>
                                        <th className="px-5 py-3.5">Contact</th>
                                        <th className="px-5 py-3.5">Department & Role</th>
                                        <th className="px-5 py-3.5">Joining Date</th>
                                        <th className="px-5 py-3.5">Salary</th>
                                        <th className="px-5 py-3.5">Status</th>
                                        <th className="px-5 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {employees.map((emp) => {
                                        const deptStyle =
                                            DEPARTMENT_BADGE_STYLES[emp.department] ||
                                            "bg-slate-100 text-slate-700 border-slate-200";
                                        const isActive = emp.status === "Active";

                                        return (
                                            <tr key={emp._id} className="transition-colors hover:bg-slate-50/70">
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                                                            {getInitials(emp.name)}
                                                        </div>
                                                        <div>
                                                            <Link
                                                                to={`/employees/${emp._id}`}
                                                                className="font-semibold text-slate-900 hover:text-indigo-600"
                                                            >
                                                                {emp.name}
                                                            </Link>
                                                            <div className="font-mono text-xs text-slate-500">
                                                                {emp.employeeId}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-1.5 text-slate-700">
                                                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                                                        <span>{emp.email}</span>
                                                    </div>
                                                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                                                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                                                        <span>{emp.phone}</span>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${deptStyle}`}
                                                    >
                                                        {emp.department}
                                                    </span>
                                                    <div className="mt-1 font-medium text-slate-700">
                                                        {emp.designation}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    {formatDate(emp.joiningDate)}
                                                </td>

                                                <td className="px-5 py-4 font-semibold text-slate-900">
                                                    {formatSalary(emp.salary)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <button
                                                        type="button"
                                                        disabled={togglingId === emp._id}
                                                        onClick={() => handleToggleStatus(emp)}
                                                        title="Click to toggle Active/Inactive status"
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                                                            isActive
                                                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100"
                                                                : "bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
                                                        }`}
                                                    >
                                                        <span
                                                            className={`h-1.5 w-1.5 rounded-full ${
                                                                isActive ? "bg-emerald-500" : "bg-rose-500"
                                                            }`}
                                                        />
                                                        {togglingId === emp._id ? "Updating..." : emp.status}
                                                    </button>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <Link
                                                            to={`/employees/${emp._id}`}
                                                            title="View Profile"
                                                            className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Link>
                                                        <Link
                                                            to={`/employees/${emp._id}/edit`}
                                                            title="Edit Employee"
                                                            className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEmployeeToDelete(emp)}
                                                            title="Delete Employee"
                                                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile / Tablet Card View */}
                        <div className="divide-y divide-slate-100 lg:hidden">
                            {employees.map((emp) => {
                                const isActive = emp.status === "Active";
                                return (
                                    <div key={emp._id} className="space-y-3 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                                                    {getInitials(emp.name)}
                                                </div>
                                                <div>
                                                    <Link
                                                        to={`/employees/${emp._id}`}
                                                        className="font-semibold text-slate-900"
                                                    >
                                                        {emp.name}
                                                    </Link>
                                                    <p className="text-xs text-slate-500">
                                                        {emp.employeeId} • {emp.designation}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                disabled={togglingId === emp._id}
                                                onClick={() => handleToggleStatus(emp)}
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                    isActive
                                                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                                                        : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                                                }`}
                                            >
                                                {emp.status}
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                                            <div>Dept: {emp.department}</div>
                                            <div>Salary: {formatSalary(emp.salary)}</div>
                                            <div className="col-span-2 truncate">Email: {emp.email}</div>
                                        </div>

                                        <div className="flex items-center justify-end gap-2 pt-1">
                                            <Link
                                                to={`/employees/${emp._id}`}
                                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700"
                                            >
                                                Profile
                                            </Link>
                                            <Link
                                                to={`/employees/${emp._id}/edit`}
                                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700"
                                            >
                                                Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => setEmployeeToDelete(emp)}
                                                className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            <ConfirmDeleteModal
                employee={employeeToDelete}
                onCancel={() => setEmployeeToDelete(null)}
                onConfirm={handleConfirmDelete}
                isDeleting={isDeleting}
            />
        </div>
    );
}
