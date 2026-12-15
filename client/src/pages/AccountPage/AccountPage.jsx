import { useContext, useState } from "react";
import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { UserContext } from "../../context/UserContext";
import { Navigate } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export function AccountPage() {
  const { user, loading } = useContext(UserContext);

  const [showAddFriend, setShowAddFriend] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleAddFriend = async () => {
    try {
      setMessage("");

      await axios.post(
        `${API_URL}/api/v1/users/add-friend`,
        { email },
        { withCredentials: true },
      );

      setMessage("Friend added!");
      setEmail("");
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong");
    }
  };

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
            onClick={() => setShowAddFriend(!showAddFriend)}
            className="h-12 rounded-2xl bg-[rgb(37,211,144)] text-white"
          >
            Add friends
          </button>

          {showAddFriend && (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Friend's email"
                  className="flex-1 rounded-lg bg-[#1b1a1d] border border-[#46474b] p-2 text-white"
                />
                <button
                  type="button"
                  onClick={handleAddFriend}
                  className="rounded-lg bg-green-600 px-4 text-white"
                >
                  Add
                </button>
              </div>
              {message && <p className="text-center">{message}</p>}
            </div>
          )}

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
