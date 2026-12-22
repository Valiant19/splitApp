import { Avatar } from "../../components/Avatar";
import checkIcon from "../../assets/images/check.svg";
import axios from "axios";
import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "https://splitapp-ibw1.onrender.com";

export function NewTransactionForm({
  groupId,
  members,
  currentUser,
  onCancel,
  onSuccess, // ADDED: Optional callback prop to trigger transaction list refresh in parent
}) {
  const [description, setDescription] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  function handleMemberToggle(memberId) {
    if (!memberId) return;

    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId],
    );
  }

  async function submitHandler() {
    if (!description.trim()) {
      setError("Please enter a description.");
      return;
    }
    if (Number(totalAmount) <= 0) {
      setError("Please enter a valid amount greater than 0.");
      return;
    }
    if (selectedMembers.length === 0) {
      setError("Please select at least one member to split with.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const payload = {
        description: description.trim(),
        totalAmount: Math.round(Number(totalAmount) * 100),
        paidBy: currentUser?._id,
        splitType: "EQUAL",
        splits: selectedMembers.map((memberId) => ({ user: memberId })),
      };

      const { data } = await axios.post(
        `${API_URL}/api/v1/transactions/${groupId}/add-transaction`,
        payload,
        { withCredentials: true },
      );

      console.log("Created:", data);
      onSuccess();
      onCancel();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to add transaction.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="h-dvh overflow-y-auto bg-black text-white">
      <div className="mx-auto flex min-h-full w-full max-w-xl flex-col">
        {}

        <header className="grid h-16 grid-cols-[3rem_1fr_3rem] items-center px-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting} // ADDED: Prevent closing mid-request
            aria-label="Cancel transaction"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-50"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <h1 className="text-center text-lg font-semibold">New transaction</h1>
          <button
            onClick={submitHandler}
            disabled={isSubmitting} // ADDED: Prevent duplicate submissions while saving
            type="button"
            aria-label="Submit transaction"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-50"
          >
            <img src={checkIcon} alt="" className="h-6 w-6" />
          </button>
        </header>

        <main className="flex flex-1 flex-col gap-6 px-4 pb-8 pt-5">
          {/* ADDED: Error alert banner when validation or API request fails */}
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-2 text-sm text-[#a1a1aa]">
            Description
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              type="text"
              name="description"
              placeholder="What was this expense for?"
              className="h-12 rounded-xl border border-[#37373b] bg-[#1c1c1e] px-4 text-base text-white outline-none placeholder:text-[#77777f] focus:border-[#25d390]"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-[#a1a1aa]">
            Total amount
            <div className="flex h-12 items-center rounded-xl border border-[#37373b] bg-[#1c1c1e] px-4 focus-within:border-[#25d390]">
              <span className="mr-2 text-base text-white">₹</span>
              <input
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                type="number"
                name="totalAmount"
                min="0"
                step="any"
                placeholder="0.00"
                className="h-full min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-[#77777f]"
              />
            </div>
          </label>

          <div className="rounded-xl border border-[#37373b] bg-[#1c1c1e] px-4 py-3">
            <p className="text-xs text-[#8a8f98]">Paid by</p>
            <p className="mt-1 text-sm font-medium">
              {currentUser?.username || "Current user"}
            </p>
          </div>

          <div className="rounded-xl border border-[#37373b] bg-[#1c1c1e] px-4 py-3">
            <p className="text-xs text-[#8a8f98]">Split type</p>
            <p className="mt-1 text-sm font-medium">Equally</p>
          </div>

          <fieldset>
            <legend className="mb-3 text-sm font-semibold">Split with</legend>
            <div className="overflow-hidden rounded-xl border border-[#37373b] bg-[#1c1c1e]">
              {members.map((member, index) => {
                const memberId =
                  typeof member === "string" ? member : member?._id;
                const name =
                  typeof member === "string"
                    ? "Group member"
                    : member?.username || "Group member";

                return (
                  <label
                    key={memberId || `${name}-${index}`}
                    className={`flex cursor-pointer items-center gap-3 px-4 py-3 ${
                      index > 0 ? "border-t border-[#303034]" : ""
                    }`}
                  >
                    <Avatar name={name} />
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {name}
                      {currentUser &&
                        (String(memberId) === String(currentUser._id) ||
                          name === currentUser.username) && (
                          <span className="ml-2 text-xs text-[#8a8f98]">
                            (You)
                          </span>
                        )}
                    </span>
                    <input
                      type="checkbox"
                      name="splits"
                      value={memberId || ""}
                      checked={selectedMembers.includes(memberId)}
                      onChange={() => handleMemberToggle(memberId)}
                      className="h-5 w-5 accent-[#25d390]"
                    />
                  </label>
                );
              })}
            </div>
          </fieldset>
        </main>
      </div>
    </div>
  );
}
