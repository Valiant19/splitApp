import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://splitapp-ibw1.onrender.com"
).replace(/\/+$/, "");

export function IsVerified() {
  const navigate = useNavigate();
  const email = useLocation().state?.email;
  const [resendMessage, setResendMessage] = useState("");
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!email) return navigate("/sign-up", { replace: true });

    const id = setInterval(async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/v1/auth/verification-status?email=${encodeURIComponent(email)}`,
        );
        const result = await res.json();
        if (result.data?.isEmailVerified) navigate("/groups", { replace: true });
      } catch {
        // keep waiting
      }
    }, 3000);

    return () => clearInterval(id);
  }, [email, navigate]);

  async function resend() {
    setResendMessage("");
    setIsResending(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/auth/resend-verification`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to resend verification email.",
        );
      }

      setResendMessage(
        result.message ||
          "If that account exists and is unverified, an email has been sent.",
      );
    } catch (requestError) {
      setResendMessage(
        requestError instanceof Error
          ? requestError.message
          : "Unable to connect to the server. Please try again.",
      );
    } finally {
      setIsResending(false);
    }
  }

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
          disabled={isResending}
          className="mt-4 text-sm text-[#25d390] underline underline-offset-4 disabled:opacity-60"
        >
          {isResending ? "Sending..." : "Resend verification mail"}
        </button>
        {resendMessage && (
          <p className="mt-3 text-sm text-zinc-400" role="status">
            {resendMessage}
          </p>
        )}
        <div>
          <button
            type="button"
            onClick={() => navigate("/sign-up")}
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