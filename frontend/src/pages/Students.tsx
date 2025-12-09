import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

interface Student {
    id: number;
    full_name: string;
    student_id: string;
    grade_level: string;
    status:
    | "active"
    | "promoted"
    | "expelled"
    | "graduated"
    | "suspended"
    | "demoted";
}

const STATUS_OPTIONS: Student["status"][] = [
    "active",
    "promoted",
    "expelled",
    "graduated",
    "suspended",
    "demoted",
];

const STATUS_COLORS: Record<Student["status"], string> = {
    active: "bg-green-100 text-green-700",
    promoted: "bg-blue-100 text-blue-700",
    expelled: "bg-red-100 text-red-600",
    graduated: "bg-purple-100 text-purple-700",
    suspended: "bg-yellow-100 text-yellow-700",
    demoted: "bg-orange-100 text-orange-700",
};

const StudentsPage: React.FC = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [newStatus, setNewStatus] = useState<Student["status"]>("active");

    const navigate = useNavigate();

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem("access_token");

            const res = await axios.get("/api/students/", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setStudents(res.data);
        } catch (err) {
            console.error("Error fetching students", err);
        }
        setLoading(false);
    };

    const openStatusModal = (student: Student) => {
        setSelectedStudent(student);
        setNewStatus(student.status);
    };

    const updateStudentStatus = async () => {
        if (!selectedStudent) return;

        try {
            const token = localStorage.getItem("access_token");

            await axios.patch(
                `/api/students/${selectedStudent.id}/`,
                { status: newStatus },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            // Instant UI update
            setStudents((prev) =>
                prev.map((s) =>
                    s.id === selectedStudent.id ? { ...s, status: newStatus } : s
                )
            );

            setSelectedStudent(null);
        } catch (err) {
            console.error("Error updating status", err);
        }
    };

    if (loading) return <p className="p-4">Loading students...</p>;

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Students</h1>

            <div className="overflow-x-auto shadow border rounded-lg">
                <table className="min-w-full bg-white text-sm">
                    <thead className="bg-gray-100 text-gray-700">
                        <tr>
                            <th className="p-3 text-left">Full Name</th>
                            <th className="p-3 text-left">Student ID</th>
                            <th className="p-3 text-left">Grade Level</th>
                            <th className="p-3 text-left">Status</th>
                            <th className="p-3 text-left">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((student) => (
                            <tr
                                key={student.id}
                                className="border-t hover:bg-gray-50 transition"
                            >
                                <td className="p-3">{student.full_name}</td>
                                <td className="p-3">{student.student_id}</td>
                                <td className="p-3">{student.grade_level}</td>

                                <td className="p-3">
                                    <span
                                        className={`px-2 py-1 rounded text-xs font-medium capitalize ${STATUS_COLORS[student.status]}`}
                                    >
                                        {student.status}
                                    </span>
                                </td>

                                <td className="p-3 space-x-2">
                                    <button
                                        className="px-3 py-1 bg-blue-600 text-white rounded"
                                        onClick={() =>
                                            navigate(`/students/${student.id}`)
                                        }
                                    >
                                        View
                                    </button>

                                    <button
                                        className="px-3 py-1 bg-gray-700 text-white rounded"
                                        onClick={() => openStatusModal(student)}
                                    >
                                        Manage Status
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* STATUS MODAL */}
            {selectedStudent && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-80">
                        <h2 className="text-xl font-semibold mb-4">
                            Update Status — {selectedStudent.full_name}
                        </h2>

                        <label className="block mb-2 font-medium">
                            Select Status:
                        </label>

                        <select
                            className="w-full border p-2 rounded"
                            value={newStatus}
                            onChange={(e) =>
                                setNewStatus(e.target.value as Student["status"])
                            }
                        >
                            {STATUS_OPTIONS.map((status) => (
                                <option key={status} value={status}>
                                    {status.charAt(0).toUpperCase() +
                                        status.slice(1)}
                                </option>
                            ))}
                        </select>

                        <div className="flex justify-end mt-4 space-x-2">
                            <button
                                className="px-4 py-1 bg-gray-300 rounded"
                                onClick={() => setSelectedStudent(null)}
                            >
                                Cancel
                            </button>

                            <button
                                className="px-4 py-1 bg-green-600 text-white rounded"
                                onClick={updateStudentStatus}
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentsPage;
