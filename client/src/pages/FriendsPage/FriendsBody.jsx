import { useEffect, useState } from "react";
import { AddExpenseButton } from "../../components/AddExpenseButton";
import { FriendContainer } from "./FriendContainer";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export function FriendsBody({ userId }) {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return;

    const fetchFriends = async () => {
      try {
        setError("");

        const response = await fetch(
          `${API_URL}/api/v1/users/${userId}/friends`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch friends (status ${response.status})`,
          );
        }

        const data = await response.json();

        // Normalize MongoDB fields (_id, username) to match FriendContainer's expected shape
        const formattedFriends = (
          Array.isArray(data.friends) ? data.friends : []
        )
          .filter(Boolean)
          .map((friend) => {
            const friendId = String(friend._id ?? friend.id ?? "unknown");
            const username =
              typeof friend.username === "string" ? friend.username.trim() : "";

            return {
              userId: friendId,
              name: username || "Unknown friend",
              email: friend.email,
              balance: friend.balance ?? 0,
            };
          });

        setFriends(formattedFriends);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFriends();
  }, [userId]);

  if (!userId) {
    return (
      <div className="min-h-0 flex-1 bg-black p-4 text-red-400 text-center">
        Error: User ID is missing.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-0 flex-1 bg-black p-4 text-white text-center">
        Loading friends...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-0 flex-1 bg-black p-4 text-red-400 text-center">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="friends-body-scroll min-h-0 flex-1 relative overflow-y-auto pl-3 pr-3 bg-black">
      <div className="bg-[#1b1a1d] border-2 border-[#46474b] rounded-2xl pl-2 pr-2 pt-2 pb-2 flex flex-col gap-1 mt-4">
        {friends.length === 0 ? (
          <p className="text-[#7b7d83] text-center py-4">
            No friends added yet.
          </p>
        ) : (
          friends.map((friend, index) => (
            <div key={friend.userId}>
              {index > 0 && (
                <div aria-hidden="true" className="h-px bg-white/20" />
              )}
              <FriendContainer friend={friend} />
            </div>
          ))
        )}
      </div>

      <div className="h-4"></div>
      <AddExpenseButton />
    </div>
  );
}
