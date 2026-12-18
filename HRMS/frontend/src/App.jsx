import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { CheckCircle2, X, XCircle } from "lucide-react";
import Navbar from "./components/Navbar";
import EmployeeDirectoryPage from "./pages/EmployeeDirectoryPage";
import EmployeeFormPage from "./pages/EmployeeFormPage";
import EmployeeProfilePage from "./pages/EmployeeProfilePage";

export default function App() {
    const [toast, setToast] = useState(null);

    const handleNotify = (type, message) => {
        setToast({ type, message });
        setTimeout(() => {
            setToast((current) => (current?.message === message ? null : current));
        }, 3500);
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            {toast && (
                <div className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg ring-1 ring-slate-200">
                    {toast.type === "success" ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                        <XCircle className="h-5 w-5 text-rose-600" />
                    )}
                    <span className="text-sm font-medium text-slate-800">{toast.message}</span>
                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        className="rounded p-0.5 text-slate-400 hover:text-slate-600"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Routes>
                    <Route path="/" element={<Navigate to="/employees" replace />} />
                    <Route path="/employees" element={<EmployeeDirectoryPage onNotify={handleNotify} />} />
                    <Route path="/employees/new" element={<EmployeeFormPage onNotify={handleNotify} />} />
                    <Route path="/employees/:id" element={<EmployeeProfilePage onNotify={handleNotify} />} />
                    <Route path="/employees/:id/edit" element={<EmployeeFormPage onNotify={handleNotify} />} />
                    <Route path="*" element={<Navigate to="/employees" replace />} />
                </Routes>
            </main>
        </div>
    );
}
