import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, UserPlus } from "lucide-react";
import { createEmployee, getEmployeeById, updateEmployee } from "../services/api";
import { DEPARTMENTS, EMPLOYMENT_TYPES } from "../constants/employeeConfig";

const INITIAL_FORM = {
    employeeId: "",
    name: "",
    email: "",
    phone: "",
    department: "IT",
    designation: "",
    joiningDate: new Date().toISOString().split("T")[0],
    salary: "",
    status: "Active",
    employmentType: "Full-Time",
    address: "",
};

export default function EmployeeFormPage({ onNotify }) {
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const navigate = useNavigate();

    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(isEditMode);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");

    useEffect(() => {
        if (!isEditMode) return;

        const fetchEmployee = async () => {
            try {
                setLoading(true);
                const result = await getEmployeeById(id);
                const emp = result.data;
                setFormData({
                    employeeId: emp.employeeId || "",
                    name: emp.name || "",
                    email: emp.email || "",
                    phone: emp.phone || "",
                    department: emp.department || "IT",
                    designation: emp.designation || "",
                    joiningDate: emp.joiningDate ? emp.joiningDate.split("T")[0] : "",
                    salary: emp.salary ?? "",
                    status: emp.status || "Active",
                    employmentType: emp.employmentType || "Full-Time",
                    address: emp.address || "",
                });
            } catch (err) {
                setFormError(err.response?.data?.message || "Failed to load employee details");
            } finally {
                setLoading(false);
            }
        };

        fetchEmployee();
    }, [id, isEditMode]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === "employeeId" ? value.toUpperCase() : value,
        }));
    };

    const validateClientForm = () => {
        if (!formData.employeeId.trim()) return "Employee ID is required (e.g., EMP101).";
        if (!formData.name.trim()) return "Full Name is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) return "Enter a valid email address.";
        if (!/^[0-9]{10}$/.test(formData.phone.trim())) return "Phone number must be exactly 10 digits.";
        if (!formData.designation.trim()) return "Designation is required.";
        if (!formData.joiningDate) return "Joining date is required.";
        if (formData.salary === "" || Number(formData.salary) < 0) return "Salary must be 0 or greater.";
        return "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError("");

        const clientErr = validateClientForm();
        if (clientErr) {
            setFormError(clientErr);
            return;
        }

        try {
            setSubmitting(true);
            const payload = {
                ...formData,
                salary: Number(formData.salary),
            };

            if (isEditMode) {
                await updateEmployee(id, payload);
                onNotify?.("success", "Employee record updated successfully");
                navigate(`/employees/${id}`);
            } else {
                const res = await createEmployee(payload);
                onNotify?.("success", "New employee added successfully");
                navigate(`/employees/${res.data?._id || ""}`);
            }
        } catch (err) {
            setFormError(err.response?.data?.message || "Could not save employee record");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                Loading employee details...
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <Link
                        to={isEditMode ? `/employees/${id}` : "/employees"}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Back</span>
                    </Link>
                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                        {isEditMode ? "Update Employee Record" : "Add New Employee"}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {isEditMode
                            ? "Modify job role, department assignment, compensation, or active status."
                            : "Create a new employee profile and assign department, designation, and status."}
                    </p>
                </div>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
            >
                {formError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        {formError}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Employee ID <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="employeeId"
                            value={formData.employeeId}
                            onChange={handleChange}
                            placeholder="EMP101"
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm uppercase focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Full Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Rahul Sharma"
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Email Address <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="rahul@example.com"
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Phone Number (10 digits) <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="9876543210"
                            maxLength={10}
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Department <span className="text-rose-500">*</span>
                        </label>
                        <select
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        >
                            {DEPARTMENTS.map((dept) => (
                                <option key={dept} value={dept}>
                                    {dept}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Designation <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="designation"
                            value={formData.designation}
                            onChange={handleChange}
                            placeholder="Software Developer"
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Joining Date <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="date"
                            name="joiningDate"
                            value={formData.joiningDate}
                            onChange={handleChange}
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">
                            Monthly Salary (INR) <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="number"
                            name="salary"
                            value={formData.salary}
                            onChange={handleChange}
                            placeholder="45000"
                            min="0"
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">Employment Type</label>
                        <select
                            name="employmentType"
                            value={formData.employmentType}
                            onChange={handleChange}
                            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        >
                            {EMPLOYMENT_TYPES.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">Employee Status</label>
                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-slate-700">Address (Optional)</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            rows={2}
                            placeholder="City, State, PIN"
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                        />
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
                    <Link
                        to="/employees"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                        Cancel
                    </Link>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                    >
                        {isEditMode ? <Save className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                        <span>{submitting ? "Saving..." : isEditMode ? "Save Changes" : "Create Employee"}</span>
                    </button>
                </div>
            </form>
        </div>
    );
}
