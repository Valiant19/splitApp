import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "https://splitapp-ibw1.onrender.com"
).replace(/\/+$/, "");

export function SignUpPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Unable to register. Please try again.");
      }

      navigate("/verify-email", { state: { email } });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to connect to the server. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-black text-white">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 pb-16"
      >
        <h1 className="text-[32px] leading-tight font-bold">Create account</h1>
        <p className="mt-3 text-base text-zinc-400">
          Enter your username and email to get started
        </p>

        <div className="mt-10">
          <label
            htmlFor="username"
            className="mb-2 block text-sm text-zinc-300"
          >
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            minLength={2}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="h-14 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 text-white outline-none focus:border-emerald-400"
            required
          />
        </div>

        <div className="mt-5">
          <label htmlFor="email" className="mb-2 block text-sm text-zinc-300">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-14 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 text-white outline-none focus:border-emerald-400"
            required
          />
        </div>

        {error && (
          <p className="mt-4 text-sm text-red-400" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 h-10 rounded-2xl bg-[rgb(37,211,144)] text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Sign up"}
        </button>
        <button
          type="button"
          onClick={() => navigate("/log-in")}
          className="mt-4 self-center text-sm text-zinc-400 hover:text-white"
        >
          Already have an account? Log in
        </button>
      </form>
    </main>
  );
}

export default SignUpPage;
