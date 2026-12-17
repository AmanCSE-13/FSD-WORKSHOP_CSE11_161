
import { useEffect, useState } from "react";

function StudentForm({ onAddStudent, editStudent, onCancelEdit }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");

  useEffect(() => {
    if (editStudent) {
      setName(editStudent.name);
      setEmail(editStudent.email);
      setCourse(editStudent.course);
    } else {
      setName("");
      setEmail("");
      setCourse("");
    }
  }, [editStudent]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !course.trim()) {
      alert("Please fill all fields");
      return;
    }

    await onAddStudent({
      name: name.trim(),
      email: email.trim(),
      course: course.trim(),
    });

    setName("");
    setEmail("");
    setCourse("");
  }

  return (
    <form className="student-form" onSubmit={handleSubmit}>
      <h2>{editStudent ? "Update Student" : "Add Student"}</h2>

      <input
        type="text"
        placeholder="Student Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="email"
        placeholder="Student Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="text"
        placeholder="Course"
        value={course}
        onChange={(e) => setCourse(e.target.value)}
      />

      <div className="form-actions">
        <button type="submit">
          {editStudent ? "Update Student" : "Add Student"}
        </button>

        {editStudent && (
          <button
            type="button"
            className="cancel-btn"
            onClick={onCancelEdit}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default StudentForm;
