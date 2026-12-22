import { useState, useEffect } from "react";
import { UserContext } from "./UserContext";

const API_URL = import.meta.env.VITE_API_URL || "https://splitapp-ibw1.onrender.com";

const UserContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const response = await fetch(`${API_URL}/api/v1/auth/me`, {
          method: "GET",
          credentials: "include", // sends the cookie
        });

        // Not logged in
        if (response.status === 401) {
          setUser(null);
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch current user");
        }

        setUser(data.data);
      } catch (err) {
        setUser(null);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading, error }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserContextProvider;