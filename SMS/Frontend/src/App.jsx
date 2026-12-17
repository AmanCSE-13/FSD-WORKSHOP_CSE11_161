
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import StudentForm from "./components/StudentForm";
import StudentList from "./components/StudentList";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [editStudent, setEditStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(API_URL);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to load students");
      }
      setStudents(data);
    } catch (err) {
      setError(err.message || "Could not connect to server");
    } finally {
      setLoading(false);
    }
  }

  async function addStudent(studentData) {
    try {
      setError("");
      if (editStudent) {
        const res = await fetch(`${API_URL}/${editStudent._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(studentData),
        });
        const updated = await res.json();
        if (!res.ok) {
          throw new Error(updated.message || "Failed to update student");
        }
        setStudents((prev) =>
          prev.map((item) => (item._id === updated._id ? updated : item))
        );
        setEditStudent(null);
      } else {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(studentData),
        });
        const created = await res.json();
        if (!res.ok) {
          throw new Error(created.message || "Failed to add student");
        }
        setStudents((prev) => [created, ...prev]);
      }
    } catch (err) {
      setError(err.message || "Request failed");
    }
  }

  async function deleteStudent(id) {
    try {
      setError("");
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to delete student");
      }
      setStudents((prev) => prev.filter((student) => student._id !== id));
      if (editStudent && editStudent._id === id) {
        setEditStudent(null);
      }
    } catch (err) {
      setError(err.message || "Failed to delete student");
    }
  }

  function handleEdit(student) {
    setEditStudent(student);
  }

  function handleCancelEdit() {
    setEditStudent(null);
  }

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Navbar />

      <main className="container">
        <h1>Student Management System</h1>
        <p className="subtitle">Manage your student records</p>

        {error && <p className="error-message">{error}</p>}

        <StudentForm
          onAddStudent={addStudent}
          editStudent={editStudent}
          onCancelEdit={handleCancelEdit}
        />

        <div className="search-box">
          <input
            type="text"
            placeholder="Search student by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <StudentList
          students={filteredStudents}
          loading={loading}
          onDelete={deleteStudent}
          onEdit={handleEdit}
        />
      </main>
    </div>
  );
}

export default App;
