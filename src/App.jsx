import { useState, useEffect } from "react";
import LoginPage from "./Components/LoginPage.jsx";
import TransactionsPage from "./Components/TransactionsPage.jsx";
import AdminPage from "./Components/AdminPage.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";
import AccessDeniedPage from "./Components/AccessDeniedPage.jsx";
import apiClient from "./Services/apiClient.js"; // Adjust path if needed

import {
  Route,
  createBrowserRouter,
  createRoutesFromElements,
  RouterProvider,
  Navigate
} from "react-router-dom";

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path='/' element={<LoginPage />} />
      <Route
        path="/transactions"
        element={
          <ProtectedRoute>
            <TransactionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-panel"
        element={
          <ProtectedRoute allowedRoles={["ADMIN", "MASTER_ADMIN"]}>
            <AdminPage />
          </ProtectedRoute>
        }
      />
      <Route path="/unauthorized" element={<AccessDeniedPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </>
  )
);

export default function App() {
  const [isAppLoading, setIsAppLoading] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      // 1. Check if token exists in storage
      const token = localStorage.getItem("google_id_token"); // Use your actual storage key

      if (!token) {
        setIsAppLoading(false); // No token, let them go to LoginPage
        return;
      }

      try {
        await apiClient.get("/auth/verify");
      } catch (error) {
        console.error("Token expired or invalid", error);
        localStorage.removeItem("google_id_token");
        localStorage.removeItem("userEmail"); 
        localStorage.removeItem("userName");
        localStorage.removeItem("userRole");
      } finally {
        setIsAppLoading(false);
      }
    };

    verifyToken();
  }, []);

  // Show a loading screen while communicating with the backend
  if (isAppLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <h2>Loading...</h2>
      </div>
    );
  }

  // Once loading is false, render the routes
  return <RouterProvider router={router} />;
}