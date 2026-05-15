import { Link, useNavigate } from "react-router-dom";
import { signOut } from "../services/supabase";
import { useAuthStore } from "../context/store";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();

  const handleLogout = async () => {
    try {
      await signOut();
      setUser(null);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <nav className="bg-blue-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="text-2xl font-bold">
            📕 DukanDiary
          </Link>

          <div className="hidden md:flex space-x-1">
            <Link
              to="/dashboard"
              className="px-3 py-2 rounded-md hover:bg-blue-700 transition"
            >
              Dashboard
            </Link>
            <Link
              to="/sales"
              className="px-3 py-2 rounded-md hover:bg-blue-700 transition"
            >
              Sales
            </Link>
            <Link
              to="/customers"
              className="px-3 py-2 rounded-md hover:bg-blue-700 transition"
            >
              Customers
            </Link>
            <Link
              to="/expenses"
              className="px-3 py-2 rounded-md hover:bg-blue-700 transition"
            >
              Expenses
            </Link>
            <Link
              to="/reports"
              className="px-3 py-2 rounded-md hover:bg-blue-700 transition"
            >
              Reports
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            {user && (
              <>
                <span className="text-sm">{user.email}</span>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-md transition"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
