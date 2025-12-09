// src/pages/Dashboard.tsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";

type StatsType = {
    total_users: number;
    total_students: number;
    total_teachers: number;  
    total_admins: number;
    total_parents: number;
    subjects: number;
};

type SignupData = {
    date: string;
    count: number;
};

const COLORS = ["#3B82F6", "#10B981", "#8B5CF6", "#F59E0B", "#EF4444"];

const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const { isAuthenticated, token, logout } = useAuth();

    const [stats, setStats] = useState<StatsType>({
        total_users: 0,
        total_students: 0,
        total_teachers: 0,
        total_admins: 0,
        total_parents: 0,
        subjects: 0,
    });

    const [signupData, setSignupData] = useState<SignupData[]>([]);
    const [loading, setLoading] = useState(true);
    const [firstName, setFirstName] = useState<string>("User");
    const [role, setRole] = useState<string>("Unknown");

    useEffect(() => {
        if (!isAuthenticated || !token) {
            navigate("/login");
            return;
        }

        const fetchUserAndStats = async () => {
            try {
                // ✅ Get user info
                const userRes = await api.get("user-role/");
                if (userRes.data) {
                    const firstNameFromAPI =
                        userRes.data.first_name || userRes.data.username || "User";
                    setFirstName(firstNameFromAPI);
                    setRole(userRes.data.role || "Unknown");
                }

                // ✅ Get system stats
                const statsRes = await api.get("stats/");
                setStats(statsRes.data);

                // ✅ Get signup stats
                const signupsRes = await api.get("user-signups/");
                setSignupData(signupsRes.data);
            } catch (error) {
                console.error("❌ Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserAndStats();
    }, [isAuthenticated, token, navigate]);

    const chartData = [
        { name: "Admins", value: stats.total_admins },
        { name: "Teachers", value: stats.total_teachers },
        { name: "Students", value: stats.total_students },
        { name: "Parents", value: stats.total_parents },
    ];

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-50 text-gray-700">
                <p>Redirecting to login...</p>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar />

            <div className="flex flex-col flex-1">
                <Navbar />

                <main className="flex-1 p-8 overflow-y-auto">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800">
                                Welcome back, {firstName}!
                            </h1>
                            <p className="text-gray-500">
                                You’re logged in as <strong>{role}</strong>. Here’s an overview
                                of your school system.
                            </p>
                        </div>

                    </div>  

                    {loading ? (
                        <div className="text-center text-gray-600">Loading stats...</div>
                    ) : (
                        <>
                            {/* Stats Cards */}
                            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-10">
                                <div className="bg-white shadow rounded-xl p-6">
                                    <h3 className="text-gray-500 text-sm font-medium mb-1">
                                        Total Users
                                    </h3>
                                    <p className="text-3xl font-bold text-gray-800">
                                        {stats.total_users}
                                    </p>
                                </div>

                                <div className="bg-white shadow rounded-xl p-6">
                                    <h3 className="text-gray-500 text-sm font-medium mb-1">
                                        Total Students
                                    </h3>
                                    <p className="text-3xl font-bold text-blue-600">
                                        {stats.total_students}
                                    </p>
                                </div>

                                <div className="bg-white shadow rounded-xl p-6">
                                    <h3 className="text-gray-500 text-sm font-medium mb-1">
                                        Total Teachers
                                    </h3>
                                    <p className="text-3xl font-bold text-green-600">
                                        {stats.total_teachers}
                                    </p>
                                </div>

                                <div className="bg-white shadow rounded-xl p-6">
                                    <h3 className="text-gray-500 text-sm font-medium mb-1">
                                        Total Admins
                                    </h3>
                                    <p className="text-3xl font-bold text-purple-600">
                                        {stats.total_admins}
                                    </p>
                                </div>

                                <div className="bg-white shadow rounded-xl p-6">
                                    <h3 className="text-gray-500 text-sm font-medium mb-1">
                                        Total Parents
                                    </h3>
                                    <p className="text-3xl font-bold text-indigo-600">
                                        {stats.total_parents}
                                    </p>
                                </div>

                                <div className="bg-white shadow rounded-xl p-6">
                                    <h3 className="text-gray-500 text-sm font-medium mb-1">
                                        Subjects
                                    </h3>
                                    <p className="text-3xl font-bold text-orange-600">
                                        {stats.subjects}
                                    </p>
                                </div>
                            </div>

                            {/* Combined Charts Section */}
                            <div className="bg-white shadow rounded-xl p-6 mb-10">
                                <h2 className="text-xl font-semibold text-gray-700 mb-6">
                                    System Overview
                                </h2>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                                    {/* Pie Chart - User Distribution */}
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-700 mb-4">
                                            User Distribution
                                        </h3>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <PieChart>
                                                <Pie
                                                    data={chartData}
                                                    cx="50%"
                                                    cy="50%"
                                                    outerRadius={100}
                                                    fill="#8884d8"
                                                    dataKey="value"
                                                    label
                                                >
                                                    {chartData.map((entry, index) => (
                                                        <Cell
                                                            key={`cell-${index}`}
                                                            fill={COLORS[index % COLORS.length]}
                                                        />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Bar Chart - New User Signups */}
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-700 mb-4">
                                            New User Signups (Last 7 Days)
                                        </h3>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <BarChart data={signupData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                                                <YAxis tick={{ fontSize: 12 }} />
                                                <Tooltip />
                                                <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
};

export default Dashboard;


