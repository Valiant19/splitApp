import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function SignUpPage() {
  const navigate = useNavigate();
  const [mobileNum, setMobileNum] = useState("");

  return (
    <main className="flex min-h-dvh flex-col bg-black text-white">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (mobileNum.length == 10) {
            navigate("/");
          }
        }}
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 pb-16"
      >
        <h1 className="text-[32px] leading-tight font-bold">
          Enter mobile number
        </h1>
        <p className="mt-3 text-base text-zinc-400">
          We will use this number to set up your account
        </p>

        <div className="mt-10">
          <label
            htmlFor="mobile-number"
            className="mb-2 block text-sm text-zinc-300"
          >
            Mobile number
          </label>
          <div className="flex h-14 items-center rounded-xl border border-zinc-700 bg-zinc-950 px-4 focus-within:border-emerald-400">
            <span className="border-r border-zinc-700 pr-3 text-base text-zinc-300">
              +91
            </span>
            <input
              id="mobile-number"
              name="mobileNumber"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              minLength={10}
              maxLength={10}
              value={mobileNum}
              placeholder="00000 00000"
              onChange={(event) => setMobileNum(event.target.value.replace(/\D/g, ""))}
              className="min-w-0 flex-1 border-0 bg-transparent px-3 text-lg text-white outline-none placeholder:text-zinc-600"
              required
            />
          </div>
        </div>
        <button
          type="submit"
          className="mt-6 h-10 rounded-2xl bg-[rgb(37,211,144)] text-white"
        >
          Sign-In
        </button>
      </form>
    </main>
  );
}

export default SignUpPage;
