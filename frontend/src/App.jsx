import { useContext, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { AuthContext } from "react-oauth2-code-pkce";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  useNavigate,
} from "react-router-dom";
import {
  AppBar, Toolbar, Typography, Button, Box,
  Container, Avatar, CircularProgress,
} from "@mui/material";
import { setCredentials, logout } from "./store/authSlice";
import ActivityForm from "./components/ActivityForm";
import ActivityList from "./components/ActivityList";
import ActivityDetail from "./components/ActivityDetail";

// ── Login Page ─────────────────────────────────────────────────
const LoginPage = ({ onLogin }) => (
  <Box sx={{
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
    gap: 3,
  }}>
    <Typography sx={{ fontSize: "4rem" }}>🏋️</Typography>
    <Typography variant="h3" sx={{
      color: "white", fontWeight: 800, letterSpacing: "-1px",
    }}>
      FitTrack
    </Typography>
    <Typography variant="h6" sx={{
      color: "rgba(255,255,255,0.65)", mb: 2,
      textAlign: "center", px: 3,
    }}>
      Track your fitness journey · Get AI-powered insights
    </Typography>
    <Button
      variant="contained"
      size="large"
      onClick={() => onLogin()}
      sx={{
        px: 5, py: 1.5, borderRadius: 3,
        fontSize: "1rem", fontWeight: 700,
        background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
        color: "#0f2027",
        boxShadow: "0 8px 32px rgba(67,233,123,0.35)",
        "&:hover": {
          background: "linear-gradient(135deg, #38f9d7 0%, #43e97b 100%)",
          boxShadow: "0 12px 40px rgba(67,233,123,0.55)",
          transform: "translateY(-2px)",
        },
        transition: "all 0.3s ease",
      }}
    >
      Login with Keycloak
    </Button>
  </Box>
);

// ── Navbar ─────────────────────────────────────────────────────
const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const username = user?.preferred_username || user?.name || user?.email || "User";
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <AppBar position="sticky" elevation={0} sx={{
      background: "linear-gradient(135deg, #0f2027 0%, #203a43 100%)",
      borderBottom: "1px solid rgba(255,255,255,0.08)",
    }}>
      <Toolbar sx={{ gap: 2 }}>
        <Typography
          variant="h6"
          fontWeight={800}
          sx={{ flexGrow: 1, cursor: "pointer", letterSpacing: "-0.5px" }}
          onClick={() => navigate("/activities")}
        >
          🏋️ FitTrack
        </Typography>
        <Avatar sx={{
          width: 34, height: 34,
          bgcolor: "#43e97b", color: "#0f2027",
          fontSize: "0.8rem", fontWeight: 700,
        }}>
          {initials}
        </Avatar>
        <Typography sx={{ color: "rgba(255,255,255,0.75)", fontSize: "0.9rem" }}>
          {username}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          onClick={() => onLogout()}
          sx={{
            borderColor: "rgba(255,255,255,0.35)",
            color: "white",
            fontWeight: 600,
            "&:hover": {
              borderColor: "#ff5252",
              color: "#ff5252",
              bgcolor: "rgba(255,82,82,0.08)",
            },
          }}
        >
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
};

// ── Activities Page ────────────────────────────────────────────
const ActivitiesPage = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={800} sx={{ mb: 3, color: "#1a1a2e" }}>
        My Activities
      </Typography>
      <ActivityForm onActivityAdded={() => setRefreshKey((k) => k + 1)} />
      <ActivityList key={refreshKey} />
    </Container>
  );
};

// ── Loading Screen ─────────────────────────────────────────────
const LoadingScreen = () => (
  <Box sx={{
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    gap: 2,
    background: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
  }}>
    <CircularProgress sx={{ color: "#43e97b" }} />
    <Typography sx={{ color: "rgba(255,255,255,0.65)" }}>
      Authenticating...
    </Typography>
  </Box>
);

// ── App Root ───────────────────────────────────────────────────
function App() {
  const { token, tokenData, logIn, logOut, loginInProgress } = useContext(AuthContext);
  const dispatch = useDispatch();

  useEffect(() => {
    if (token && tokenData) {
      dispatch(setCredentials({ token, user: tokenData }));
    }
  }, [token, tokenData, dispatch]);

  const handleLogin = () => {
    // Clear stale auth state before login
    sessionStorage.removeItem("PKCE_state");
    sessionStorage.removeItem("PKCE_codeVerifier");
    logIn();
  };

  const handleLogout = () => {
    dispatch(logout());
    // Clear all auth storage
    localStorage.clear();
    sessionStorage.clear();
    logOut();
  };

  // Show loading during OAuth2 redirect callback
  if (loginInProgress) return <LoadingScreen />;

  // Show login page if not authenticated
  if (!token) return <LoginPage onLogin={handleLogin} />;

  return (
    <Router>
      <Box sx={{ minHeight: "100vh", bgcolor: "#f0f2f5" }}>
        <Navbar user={tokenData} onLogout={handleLogout} />
        <Routes>
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route
            path="/activities/:id"
            element={
              <Container maxWidth="md" sx={{ py: 4 }}>
                <ActivityDetail />
              </Container>
            }
          />
          <Route path="/" element={<Navigate to="/activities" replace />} />
          <Route path="*" element={<Navigate to="/activities" replace />} />
        </Routes>
      </Box>
    </Router>
  );
}

export default App;