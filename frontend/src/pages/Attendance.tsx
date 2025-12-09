import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

export default function Subjects() {
    return (
        <div className="flex">
            <Sidebar />
            <div className="flex-1">
                <Navbar />
                <div className="p-6">
                    <h1 className="text-2xl font-semibold mb-4">Attendance</h1>
                    <p>Manage Attendance here — coming soon!</p>
                </div>
            </div>
        </div>
    );
}
