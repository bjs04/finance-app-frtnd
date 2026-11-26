import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles }) {
  const isAuthenticated = localStorage.getItem("userEmail");
  const userRole = localStorage.getItem("userRole"); // Grabs 'ADMIN' or 'NORMAL'

  // 1. AUTHENTICATION CHECK: Are they logged in at all?
  if (!isAuthenticated) {
    return <Navigate to="/" state={{ authError: "Please log in to proceed." }} replace />;
  }

  // 2. AUTHORIZATION CHECK: Are they allowed on this specific page?
  // We only run this if you actually passed 'allowedRoles' to the component
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(userRole)) {
      // If their role is missing, kick them back 403 Page!
      console.warn(`Access Denied: ${userRole} attempted to access a protected route.`);
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // 3. ALL CHECKS PASSED: Let them see the page!
  return children;
}