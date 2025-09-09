import { useEffect, useState } from "react";

function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [config, setConfig] = useState(null);
  useEffect(() => {
    const updateAuth = () => {
      const token = localStorage.getItem("accessToken");
      if (token) {
        setIsAuthenticated(true);
        setConfig({ headers: { Authorization: `Bearer ${token}` } });
      } else {
        setIsAuthenticated(false);
        setConfig(null);
      }
    };
    updateAuth();
    window.addEventListener("accessTokenUpdated", updateAuth);
    return () => {
      window.removeEventListener("accessTokenUpdated", updateAuth);
    };
  }, []);
  return { isAuthenticated, config };
}

export default useAuth;
