import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Alert,
} from "@mui/material";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import { GoogleLogin } from "@react-oauth/google";
import apiClient from '../Services/apiClient';

export default function LoginPage() {
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showExpiredAlert, setShowExpiredAlert] = useState(searchParams.get('expired') === 'true');
  const location = useLocation();
  const [showLogoutSuccess, setShowLogoutSuccess] = useState(Boolean(location.state?.successfullyLoggedOut));
  const [authError, setAuthError] = useState(location.state?.authError || null);

  useEffect(() => {
    const token = localStorage.getItem("google_id_token");
    if (token) {
      navigate("/transactions", { replace: true });
    }
  }, [navigate]);


  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setErrorMessage("");
      setShowExpiredAlert(false);
      setAuthError(null);
      setShowLogoutSuccess(false);

      if (searchParams.has('expired')) {
        searchParams.delete('expired');
        setSearchParams(searchParams);
      }

      const googleToken = credentialResponse.credential;
      console.log("1. Google Token Received:", googleToken);

      // Make the backend post call
      const response = await apiClient.post('/verifyToken', {
        token: googleToken,
      });

      // 2. SUCCESS PATH: If code reaches here, status is 200 OK (Verified AND Approved!)
      console.log("2. Verification Successful! User Profile:", response.data);

      // Save the user data and token returned by your Spring Boot server
      localStorage.setItem("userEmail", response.data.email);
      localStorage.setItem("userName", response.data.name);
      localStorage.setItem("userRole", response.data.role);
      localStorage.setItem("google_id_token", googleToken);

      // Redirect straight to the transactions dashboard
      navigate("/transactions", { state: { justLoggedIn: true } });

    } catch (error) {
      console.error("Verification Failed:", error);

      // Check if the backend sent a specific response payload
      if (error.response) {
        const status = error.response.status;
        const backendMessage = typeof error.response.data === 'string'
          ? error.response.data
          : error.response.data?.message || "Authentication failed.";

        if (status === 401 || status === 403) {
          // CASE A: Token itself was forged, expired, or invalid
          setErrorMessage(backendMessage);
        } else {
          // CASE C: 500 Internal Server Error or other anomalies
          setErrorMessage("Server error occurred. Please try again later.");
        }
      } else {
        // Handles network disconnection / backend server being turned off
        setErrorMessage("Unable to connect to the authentication server.");
      }
    }

  };

  return (
    <Box
      sx={{
        minHeight: "85vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: 4,
      }}
    >
      <Container maxWidth="xs" sx={{ maxWidth: 460, width: "100%" }}>
        {showExpiredAlert && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              fontWeight: "bold",
              borderRadius: 2.5,
              boxShadow: "0 4px 12px rgba(239, 68, 68, 0.12)",
            }}
          >
            Your session has expired. Please log in again.
          </Alert>
        )}

        {authError && (
          <Alert
            severity="warning"
            sx={{ mb: 2, fontWeight: "medium", borderRadius: 2.5 }}
          >
            {authError}
          </Alert>
        )}

        {showLogoutSuccess && (
          <Alert severity="success" sx={{ mb: 2 }}>
            You have successfully logged out.
          </Alert>
        )}

        <Card
          elevation={0}
          sx={{
            width: "100%",
            borderRadius: 4,
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)",
            backgroundColor: "background.paper",
            overflow: "hidden",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
            "&:hover": {
              boxShadow: "0 25px 30px -5px rgba(0, 0, 0, 0.12), 0 10px 12px -5px rgba(0, 0, 0, 0.06)",
            },
          }}
        >
          <CardContent sx={{ p: { xs: 3.5, sm: 4.5 }, width: "100%", boxSizing: "border-box" }}>
            <Box display="flex" flexDirection="column" alignItems="center" width="100%">
              {/* Icon and Title Header on the same line */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  gap: 1.5,
                  mb: 1,
                }}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: "12px",
                    background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#ffffff",
                    boxShadow: "0 8px 12px -2px rgba(79, 70, 229, 0.35)",
                    flexShrink: 0,
                  }}
                >
                  <AccountBalanceWalletIcon sx={{ fontSize: 24 }} />
                </Box>

                <Typography
                  variant="h5"
                  component="h1"
                  align="center"
                  sx={{
                    fontWeight: 700,
                    letterSpacing: "-0.5px",
                    color: "text.primary",
                    textAlign: "center",
                  }}
                >
                  Finance Tracker Login
                </Typography>
              </Box>

              {/* Helper text centered across the entire box width */}
              <Typography
                variant="body2"
                align="center"
                sx={{
                  width: "100%",
                  textAlign: "center",
                  color: "text.secondary",
                  mb: 3.5,
                  lineHeight: 1.5,
                  display: "block",
                }}
              >
                Sign in with Google to access your Transactions
              </Typography>

              {/* Google Login button */}
              <Box
                sx={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setErrorMessage("Login failed. Please try again.")}
                  prompt="select_account"
                />
              </Box>

              {errorMessage && (
                <Alert
                  severity="error"
                  sx={{
                    width: "100%",
                    mt: 3,
                    borderRadius: 2,
                  }}
                >
                  {errorMessage}
                </Alert>
              )}
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
