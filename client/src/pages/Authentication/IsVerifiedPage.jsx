import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

export function IsVerified() {
  const navigate = useNavigate();
  const email = useLocation().state?.email;

  useEffect(() => {
    if (!email) return navigate("/signup");

    const id = setInterval(async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/v1/auth/verification-status?email=${encodeURIComponent(email)}`,
        );
        const result = await res.json();
        if (result.data?.isEmailVerified) navigate("/home");
      } catch {
        // keep waiting
      }
    }, 3000);

    return () => clearInterval(id);
  }, [email, navigate]);

  const resend = () =>
    fetch(`${API_BASE_URL}/api/v1/auth/resend-verification`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

  return (
    <main className="flex min-h-dvh items-center justify-center bg-black px-6 text-center text-white">
      <div>
        <h1 className="text-2xl font-semibold">
          Waiting for email verification
        </h1>
        <p className="mt-3 text-zinc-400">
          Please check your inbox and verify your email to continue.
        </p>
        <button
          type="button"
          onClick={resend}
          className="mt-4 text-sm text-[#25d390] underline underline-offset-4"
        >
          Resend verification mail
        </button>
        <div>
          <button
            type="button"
            onClick={() => navigate("/signup")}
            className="mt-4 text-sm text-zinc-400 hover:text-white"
          >
            Made a mistake?
          </button>
        </div>
      </div>
    </main>
  );
}

export default IsVerified;