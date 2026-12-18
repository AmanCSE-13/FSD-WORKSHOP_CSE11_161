export const DEPARTMENTS = [
    "IT",
    "HR",
    "Finance",
    "Marketing",
    "Sales",
    "Operations",
    "Engineering",
    "Design",
];

export const EMPLOYMENT_TYPES = ["Full-Time", "Part-Time", "Contract", "Intern"];

export const DEPARTMENT_BADGE_STYLES = {
    IT: "bg-blue-50 text-blue-700 border-blue-200",
    HR: "bg-purple-50 text-purple-700 border-purple-200",
    Finance: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Marketing: "bg-pink-50 text-pink-700 border-pink-200",
    Sales: "bg-amber-50 text-amber-700 border-amber-200",
    Operations: "bg-cyan-50 text-cyan-700 border-cyan-200",
    Engineering: "bg-indigo-50 text-indigo-700 border-indigo-200",
    Design: "bg-rose-50 text-rose-700 border-rose-200",
};

export const formatSalary = (amount) => {
    const num = Number(amount || 0);
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(num);
};

export const formatDate = (dateValue) => {
    if (!dateValue) return "—";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export const getInitials = (name = "") => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "EM";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};
