import { useContext } from "react";
import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { UserContext } from "../../context/UserContext";
import { Navigate } from "react-router-dom";

export function AccountPage() {
  const { user, loading } = useContext(UserContext);

  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="h-dvh flex flex-col">
      <Header page="Account" />
      <main className="flex-1 px-4 py-6 text-white">
        <div className="flex items-center justify-between border-b border-[#46474b] py-4">
          <div>
            <div className="text-lg">{user.username}</div>
            <div className="text-sm text-[#a1a1aa]">{user.email}</div>
          </div>
          <button
            type="button"
            className="rounded-xl border border-[#46474b] px-4 py-2"
          >
            Edit
          </button>
        </div>
        <div className="flex flex-col gap-4 pt-6">
          <button
            type="button"
            className="h-12 rounded-2xl bg-[rgb(37,211,144)] text-white"
          >
            Add friends
          </button>
          <button
            type="button"
            className="h-12 rounded-2xl border border-[#46474b] text-white"
          >
            Log out
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}