import { useContext, useState } from "react";
import { Footer } from "../../components/Footer";
import { Header } from "../../components/Header";
import { UserContext } from "../../context/UserContext";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export function AccountPage() {
  const { user, setUser, loading } = useContext(UserContext);
  const navigate = useNavigate();

  const [showAddFriend, setShowAddFriend] = useState(false);
  const [showRemoveFriend, setShowRemoveFriend] = useState(false);
  const [email, setEmail] = useState("");
  const [addMessage, setAddMessage] = useState("");
  const [removeMessage, setRemoveMessage] = useState("");
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [username, setUsername] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [isSavingUsername, setIsSavingUsername] = useState(false);
  const [isRemovingFriend, setIsRemovingFriend] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isConfirmingLogout, setIsConfirmingLogout] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleUsernameEdit = async () => {
    if (!isEditingUsername) {
      setUsername(user.username || "");
      setUsernameError("");
      setIsEditingUsername(true);
      return;
    }

    const editedName = username.trim();
    if (!editedName) {
      setUsernameError("Username cannot be empty.");
      return;
    }

    try {
      setIsSavingUsername(true);
      setUsernameError("");
      await axios.post(
        `${API_URL}/api/v1/users/edit-name`,
        { editedName },
        { withCredentials: true },
      );
      setUser((currentUser) => ({ ...currentUser, username: editedName }));
      setIsEditingUsername(false);
    } catch (err) {
      setUsernameError(
        err.response?.data?.message || "Could not update username.",
      );
    } finally {
      setIsSavingUsername(false);
    }
  };

  const handleAddFriend = async () => {
    try {
      setAddMessage("");

      await axios.post(
        `${API_URL}/api/v1/users/add-friend`,
        { email },
        { withCredentials: true },
      );

      setAddMessage("Friend added!");
      setEmail("");
      setShowAddFriend(false);
    } catch (err) {
      setAddMessage(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleRemoveFriend = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setRemoveMessage("Enter a friend's email.");
      return;
    }
    if (normalizedEmail === user.email?.trim().toLowerCase()) {
      setRemoveMessage("You cannot remove yourself as a friend.");
      return;
    }

    try {
      setRemoveMessage("");
      setIsRemovingFriend(true);

      await axios.post(
        `${API_URL}/api/v1/users/remove-friend`,
        { email: normalizedEmail },
        { withCredentials: true },
      );

      setRemoveMessage("Friend removed successfully.");
      setEmail("");
      setShowRemoveFriend(false);
    } catch (err) {
      setRemoveMessage(err.response?.data?.message || "Could not remove friend.");
    } finally {
      setIsRemovingFriend(false);
    }
  };

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      setLogoutError("");

      await axios.post(
        `${API_URL}/api/v1/auth/logout`,
        {},
        { withCredentials: true },
      );

      setUser(null);
      navigate("/log-in", { replace: true });
    } catch (err) {
      setLogoutError(
        err.response?.data?.message || err.message || "Could not log out.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!user) return <Navigate to="/log-in" replace />;

  return (
    <div className="h-dvh flex flex-col">
      <Header page="Account" />
      <main className="flex-1 px-4 py-6 text-white">
        <div className="flex items-center justify-between border-b border-[#46474b] py-4">
          <div>
            {isEditingUsername ? (
              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                aria-label="Username"
                className="rounded-lg border border-[#46474b] bg-[#1b1a1d] px-3 py-2 text-white outline-none focus:border-[#25d390]"
              />
            ) : (
              <div className="text-lg">{user.username}</div>
            )}
            <div className="text-sm text-[#a1a1aa]">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={handleUsernameEdit}
            disabled={isSavingUsername}
            className="rounded-xl border border-[#46474b] px-4 py-2"
          >
            {isSavingUsername
              ? "Saving..."
              : isEditingUsername
                ? "Save"
                : "Edit"}
          </button>
        </div>
        {usernameError && (
          <p className="mt-2 text-sm text-[#e5484d]">{usernameError}</p>
        )}

        <div className="flex flex-col gap-4 pt-6">
          <button
            type="button"
            onClick={() => {
              setShowAddFriend(!showAddFriend);
              setAddMessage("");
            }}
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
            </div>
          )}
          {addMessage && (
            <p className="text-center" role="status">
              {addMessage}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              setShowRemoveFriend(!showRemoveFriend);
              setRemoveMessage("");
            }}
            className="h-12 rounded-2xl bg-[rgb(255,54,54)] text-white"
          >
            Remove Friends
          </button>
          {showRemoveFriend && (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Friend's email to remove"
                  placeholder="Friend's email"
                  required
                  className="flex-1 rounded-lg bg-[#1b1a1d] border border-[#46474b] p-2 text-white"
                />
                <button
                  type="button"
                  onClick={handleRemoveFriend}
                  disabled={isRemovingFriend}
                  className="rounded-lg bg-red-600 px-4 text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isRemovingFriend ? "Removing..." : "Remove"}
                </button>
              </div>
            </div>
          )}
          {removeMessage && (
            <p className="text-center" role="status">
              {removeMessage}
            </p>
          )}

          {logoutError && (
            <p className="text-center text-sm text-red-400" role="alert">
              {logoutError}
            </p>
          )}
          {!isConfirmingLogout ? (
            <button
              type="button"
              onClick={() => setIsConfirmingLogout(true)}
              className="h-12 rounded-2xl border border-[#46474b] text-white transition-colors hover:bg-white/5"
            >
              Log out
            </button>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#46474b] bg-[#1b1a1d] p-3">
              <p className="text-sm font-semibold text-white">Are you sure?</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsConfirmingLogout(false)}
                  disabled={isLoggingOut}
                  className="rounded-lg border border-[#46474b] px-4 py-2 text-sm text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  No
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoggingOut ? "Logging out..." : "Yes"}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
