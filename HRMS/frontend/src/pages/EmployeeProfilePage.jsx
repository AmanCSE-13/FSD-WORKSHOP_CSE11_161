import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    BadgeCheck,
    Briefcase,
    Building2,
    Calendar,
    IndianRupee,
    Mail,
    MapPin,
    Pencil,
    Phone,
    Trash2,
} from "lucide-react";
import { deleteEmployee, getEmployeeById, updateEmployeeStatus } from "../services/api";
import {
    DEPARTMENT_BADGE_STYLES,
    formatDate,
    formatSalary,
    getInitials,
} from "../constants/employeeConfig";
import ConfirmDeleteModal from "../components/ConfirmDeleteModal";

export default function EmployeeProfilePage({ onNotify }) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toggling, setToggling] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                const result = await getEmployeeById(id);
                setEmployee(result.data);
            } catch (err) {
                setError(err.response?.data?.message || "Employee profile not found");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [id]);

    const handleToggleStatus = async () => {
        if (!employee) return;
        const nextStatus = employee.status === "Active" ? "Inactive" : "Active";
        try {
            setToggling(true);
            const result = await updateEmployeeStatus(employee._id, nextStatus);
            setEmployee(result.data);
            onNotify?.("success", `${employee.name} marked as ${nextStatus}`);
        } catch (err) {
            onNotify?.("error", err.response?.data?.message || "Failed to update status");
        } finally {
            setToggling(false);
        }
    };

    const handleDelete = async () => {
        if (!employee) return;
        try {
            setIsDeleting(true);
            await deleteEmployee(employee._id);
            onNotify?.("success", `${employee.name} deleted successfully`);
            navigate("/employees");
        } catch (err) {
            onNotify?.("error", err.response?.data?.message || "Failed to delete employee");
            setIsDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                Loading employee profile...
            </div>
        );
    }

    if (error || !employee) {
        return (
            <div className="mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-white p-8 text-center">
                <p className="text-base font-semibold text-rose-700">{error || "Employee not found"}</p>
                <Link
                    to="/employees"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Directory</span>
                </Link>
            </div>
        );
    }

    const isActive = employee.status === "Active";
    const deptStyle =
        DEPARTMENT_BADGE_STYLES[employee.department] || "bg-slate-100 text-slate-700 border-slate-200";

    const infoItems = [
        { label: "Employee ID", value: employee.employeeId, icon: BadgeCheck },
        { label: "Department", value: employee.department, icon: Building2 },
        { label: "Designation", value: employee.designation, icon: Briefcase },
        { label: "Employment Type", value: employee.employmentType || "Full-Time", icon: Briefcase },
        { label: "Email Address", value: employee.email, icon: Mail },
        { label: "Phone Number", value: employee.phone, icon: Phone },
        { label: "Joining Date", value: formatDate(employee.joiningDate), icon: Calendar },
        { label: "Monthly Salary", value: formatSalary(employee.salary), icon: IndianRupee },
    ];

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    to="/employees"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Employee Directory</span>
                </Link>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        disabled={toggling}
                        onClick={handleToggleStatus}
                        className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                            isActive
                                ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                    >
                        {toggling
                            ? "Updating..."
                            : isActive
                              ? "Mark Inactive"
                              : "Mark Active"}
                    </button>

                    <Link
                        to={`/employees/${employee._id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        <Pencil className="h-4 w-4" />
                        <span>Edit Profile</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setShowDeleteModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete</span>
                    </button>
                </div>
            </div>

            {/* Profile Header Card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="h-24 bg-gradient-to-r from-indigo-600 via-indigo-500 to-blue-500" />
                <div className="px-6 pb-6 sm:px-8">
                    <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="flex items-end gap-4">
                            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-indigo-100 text-2xl font-bold text-indigo-700 shadow-sm">
                                {getInitials(employee.name)}
                            </div>
                            <div className="pb-1">
                                <h1 className="text-2xl font-bold text-slate-900">{employee.name}</h1>
                                <p className="text-sm font-medium text-slate-600">{employee.designation}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${deptStyle}`}
                            >
                                {employee.department}
                            </span>
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                    isActive
                                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                                        : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                                }`}
                            >
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                        isActive ? "bg-emerald-500" : "bg-rose-500"
                                    }`}
                                />
                                {employee.status}
                            </span>
                        </div>
                    </div>

                    {/* Profile Details Grid */}
                    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {infoItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.label}
                                    className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                                >
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 ring-1 ring-slate-200">
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-slate-500">{item.label}</p>
                                        <p className="mt-0.5 text-sm font-semibold text-slate-900">{item.value}</p>
                                    </div>
                                </div>
                            );
                        })}

                        <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:col-span-2">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 ring-1 ring-slate-200">
                                <MapPin className="h-4 w-4" />
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500">Address</p>
                                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                                    {employee.address?.trim() ? employee.address : "Not provided"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmDeleteModal
                employee={showDeleteModal ? employee : null}
                onCancel={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                isDeleting={isDeleting}
            />
        </div>
    );
}
