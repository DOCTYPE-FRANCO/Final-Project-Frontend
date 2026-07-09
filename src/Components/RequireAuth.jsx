import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import auth from "../utils/auth";
import api from "../utils/api";

function RequireAuth({ children }) {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let mounted = true;

    const token = auth.getToken();
    if (!token) {
      setAuthorized(false);
      setChecking(false);
      return;
    }

    // Validate token by requesting current user; adjust endpoint as needed
    api.get("/api/auth/me")
      .then(() => {
        if (mounted) setAuthorized(true);
      })
      .catch(() => {
        auth.removeToken();
        if (mounted) setAuthorized(false);
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });

    return () => { mounted = false; };
  }, []);

  if (checking) return null;

  if (!authorized) return <Navigate to="/login" replace />;

  return children;
}

export default RequireAuth;
