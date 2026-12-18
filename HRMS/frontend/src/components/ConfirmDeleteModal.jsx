import { AlertTriangle, X } from "lucide-react";

export default function ConfirmDeleteModal({ employee, onCancel, onConfirm, isDeleting }) {
    if (!employee) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-200">
                <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                        <AlertTriangle className="h-5 w-5" />
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <h3 className="mt-4 text-lg font-semibold text-slate-900">Delete Employee Record?</h3>
                <p className="mt-2 text-sm text-slate-600">
                    Are you sure you want to permanently remove{" "}
                    <span className="font-semibold text-slate-900">{employee.name}</span>{" "}
                    (<span className="font-mono text-xs">{employee.employeeId}</span>)? This action cannot be undone.
                </p>

                <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                    >
                        {isDeleting ? "Deleting..." : "Delete Employee"}
                    </button>
                </div>
            </div>
        </div>
    );
}
