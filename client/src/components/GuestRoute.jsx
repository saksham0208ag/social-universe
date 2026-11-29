
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  // Wait until session checking is complete
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b] text-white">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-4" />

          <p className="text-gray-400 text-sm">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  // Logged-in users should not access guest pages
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Allow visitors to access Login and Register
  return <Outlet />;
}

export default GuestRoute;
