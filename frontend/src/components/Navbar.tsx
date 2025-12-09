// src/components/Navbar.tsx
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login"); // redirect to login after logout
    };

    return (
        <nav className="bg-white shadow p-4 flex justify-between items-center">
            <h1 className="font-bold text-xl text-orange-900"></h1>
            <div className="flex items-center space-x-4">
                <button
                    onClick={handleLogout}
                    className="px-3 py-1 bg-red-700 text-white rounded-lg hover:bg-blue-700"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
}
