import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://splitapp-ibw1.onrender.com"
).replace(/\/+$/, "");

export function IsValidUser() {
  const [uid, setUid] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function retrieveUid() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
          credentials: "include",
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to retrieve user.");
        }

        if (isMounted) {
          setUid(result.data.uid);
        }
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to retrieve user."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    retrieveUid();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return;

    if (uid) {
      navigate("/groups", { state: { uid }, replace: true });
    } else {
      navigate("/sign-up", { replace: true });
    }
  }, [loading, uid, navigate]);

  if (loading) {
    return <main>Checking session...</main>;
  }

  return <main>{error && <p>{error}</p>}</main>;
}

export default IsValidUser;