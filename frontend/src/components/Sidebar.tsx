import { Link } from "react-router-dom";
import { BookOpen, Calendar, Users, Award, FileText, DollarSign } from "lucide-react";

export default function Sidebar() {
    return (
        <aside className="w-64 bg-blue-950 shadow-md h-screen p-4">
            <h2 className="text-lg font-semibold mb-6 text-blue-700">D-WISE</h2>
            <nav className="flex flex-col space-y-3">

                {/* Applied 'text-white' to the parent Link, removed individual span class */}
                <Link to="/dashboard" className="flex items-center space-x-2 text-white hover:text-blue-600">
                    <BookOpen size={18} /> <span>Dashboard</span>
                </Link>

                <Link to="/students" className="flex items-center space-x-2 text-white hover:text-blue-600">
                    <Users size={18} /> <span>Students</span>
                </Link>

                <Link to="/subjects" className="flex items-center space-x-2 text-white hover:text-blue-600">
                    <BookOpen size={18} /> <span>Subjects</span>
                </Link>

                <Link to="/attendance" className="flex items-center space-x-2 text-white hover:text-blue-600">
                    <FileText size={18} /> <span>Attendance</span>
                </Link>

                <Link to="/grades" className="flex items-center space-x-2 text-white hover:text-blue-600">
                    <Award size={18} /> <span>Grades</span>
                </Link>

                <Link to="/timetable" className="flex items-center space-x-2 text-white hover:text-blue-600">
                    <Calendar size={18} /> <span>Timetable</span>
                </Link>

                <Link to="/invoices" className="flex items-center space-x-2 text-white hover:text-blue-600">
                    <DollarSign size={18} /> <span>Invoices</span>
                </Link>

            </nav>
        </aside>
    );
}
