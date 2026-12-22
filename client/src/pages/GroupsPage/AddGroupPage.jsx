import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import checkIcon from "../../assets/images/check.svg";
import searchIcon from "../../assets/images/search-white.svg";
import { UserContext } from "../../context/UserContext";

const API_URL = import.meta.env.VITE_API_URL || "https://splitapp-ibw1.onrender.com";
axios.defaults.withCredentials = true; // send the login cookie with every request

const inputStyle =
  "rounded-xl border border-[#46474b] bg-[#1b1a1d] px-4 text-white outline-none placeholder:text-[#7b7d83] focus:border-[rgb(37,211,144)]";

export function AddGroupPage() {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [friends, setFriends] = useState([]);
  const [members, setMembers] = useState([]); // list of friend ids
  const [error, setError] = useState("");

  // load the friends of the logged-in user
  useEffect(() => {
    if (!user?._id) return;

    async function loadFriends() {
      try {
        const res = await axios.get(
          `${API_URL}/api/v1/users/${user._id}/friends`,
        );
        setFriends(res.data.friends);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      }
    }

    loadFriends();
  }, [user?._id]);

  // friends that match the search and are not selected yet
  const matches = friends.filter(
    (friend) =>
      friend.username.toLowerCase().includes(search.trim().toLowerCase()) &&
      !members.includes(friend._id),
  );

  // friends that are already selected
  const selected = friends.filter((friend) => members.includes(friend._id));

  function addMember(friend) {
    setMembers([...members, friend._id]);
    setSearch("");
  }

  function removeMember(friendId) {
    setMembers(members.filter((id) => id !== friendId));
  }

  async function handleSubmit() {
    setError("");

    if (!name.trim()) {
      setError("Please enter a group name.");
      return;
    }
    if (members.length === 0) {
      setError("Please add at least one member.");
      return;
    }

    try {
      await axios.post(`${API_URL}/api/v1/groups/add-group`, {
        name: name.trim(),
        description: description.trim(),
        members: members,
      });
      navigate("/groups");
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  }

  return (
    <div className="min-h-dvh bg-black text-white">
      <header className="grid h-16 grid-cols-[2.5rem_1fr_2.5rem] items-center gap-3 px-4">
        <button
          onClick={() => navigate("/groups")}
          className="h-10 w-10 text-2xl"
        >
          &times;
        </button>
        <h1 className="text-center text-xl font-semibold">Add New Group</h1>
        <button
          onClick={handleSubmit}
          className="flex h-10 w-10 items-center justify-center"
        >
          <img src={checkIcon} alt="Add group" className="h-6 w-6" />
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 pt-6">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Group name"
          className={`h-12 ${inputStyle}`}
        />

        <textarea
          rows="3"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          className={`resize-none p-4 ${inputStyle}`}
        />

        <div className="flex flex-col gap-3">
          <div className="flex h-12 items-center gap-3 rounded-xl border border-[#46474b] bg-[#1b1a1d] px-4">
            <img src={searchIcon} alt="" className="h-5 w-5 opacity-70" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search friends by username"
              className="flex-1 bg-transparent outline-none placeholder:text-[#7b7d83]"
            />
          </div>

          {/* search results */}
          {search.trim() && (
            <ul className="rounded-xl border border-[#46474b] bg-[#1b1a1d]">
              {matches.length === 0 && (
                <li className="px-4 py-3 text-sm text-[#7b7d83]">
                  No matching friends.
                </li>
              )}
              {matches.map((friend) => (
                <li key={friend._id}>
                  <button
                    onClick={() => addMember(friend)}
                    className="w-full px-4 py-3 text-left hover:bg-white/10"
                  >
                    {friend.username}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* selected members */}
          {selected.map((friend) => (
            <div
              key={friend._id}
              className="flex items-center justify-between rounded-xl border border-[#46474b] bg-[#1b1a1d] px-4 py-3"
            >
              <span>{friend.username}</span>
              <button
                onClick={() => removeMember(friend._id)}
                className="text-xl text-[#a1a1aa]"
              >
                &times;
              </button>
            </div>
          ))}
        </div>

        {error && <p className="text-sm text-[#e5484d]">{error}</p>}
      </main>
    </div>
  );
}
