import { useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { EachMember } from "../individual_list_items/EachMember";

const API_URL = import.meta.env.VITE_API_URL || "https://splitapp-ibw1.onrender.com";

export function MembersTab({
  members,
  currentUser,
  settlements = [],
  isLoadingSettlements,
  settlementsError,
  hasLoadedSettlements,
  isLoadingMembers,
  membersError,
  canDeleteGroup,
  isDeletingGroup,
  groupDeleteError,
  onDeleteGroup,
  onMemberRemoved,
  onMemberAdded,
}) {
  const { groupId } = useParams();
  const [addEmail, setAddEmail] = useState("");
  const [addError, setAddError] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [removeEmail, setRemoveEmail] = useState("");
  const [removeError, setRemoveError] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const netBalances = members.map((member) => ({
    userId: String(member?._id ?? member),
    email:
      member?.email ||
      (String(member?._id ?? member) === String(currentUser?._id)
        ? currentUser.email
        : ""),
    netBalance: 0,
  }));
  const memberIndexById = new Map(
    netBalances.map(({ userId }, index) => [userId, index]),
  );

  settlements.forEach((settlement) => {
    const fromId = String(settlement.from?._id ?? settlement.from);
    const toId = String(settlement.to?._id ?? settlement.to);
    const fromIndex = memberIndexById.get(fromId);
    const toIndex = memberIndexById.get(toId);
    const amount = Number(settlement.amount || 0);

    if (fromIndex !== undefined) {
      netBalances[fromIndex].netBalance -= amount;
    }
    if (toIndex !== undefined) {
      netBalances[toIndex].netBalance += amount;
    }
  });

  const handleAddMember = async (event) => {
    event.preventDefault();
    const normalizedEmail = addEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      setAddError("Enter an email address.");
      return;
    }

    const isAlreadyInGroup = members.some(
      (member) => member?.email?.trim().toLowerCase() === normalizedEmail,
    );
    if (isAlreadyInGroup) {
      setAddError("This member already exists in the group.");
      return;
    }
    if (!currentUser?._id) {
      setAddError("Could not identify the current user.");
      return;
    }

    try {
      setIsAdding(true);
      setAddError(null);
      const { data } = await axios.get(
        `${API_URL}/api/v1/users/${currentUser._id}/friends`,
        { withCredentials: true },
      );
      const friend = (data?.friends || []).find(
        (candidate) =>
          candidate.email?.trim().toLowerCase() === normalizedEmail,
      );

      if (!friend) {
        setAddError("Add them as a friend first.");
        return;
      }

      if (
        members.some(
          (member) => String(member?._id ?? member) === String(friend._id),
        )
      ) {
        setAddError("This member already exists in the group.");
        return;
      }

      await axios.post(
        `${API_URL}/api/v1/groups/${groupId}/add-member`,
        { userId: friend._id },
        { withCredentials: true },
      );
      onMemberAdded(friend);
      setAddEmail("");
    } catch (err) {
      setAddError(
        err.response?.data?.message || err.message || "Could not add member.",
      );
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveMember = async (event) => {
    event.preventDefault();
    const normalizedEmail = removeEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      setRemoveError("Enter the member's email address.");
      return;
    }
    if (isLoadingSettlements) {
      setRemoveError(
        "Wait for settlements to finish loading before removing a member.",
      );
      return;
    }
    if (settlementsError) {
      setRemoveError(
        "Could not verify settlements. Try again before removing a member.",
      );
      return;
    }

    const member = members.find(
      (candidate) => candidate?.email?.trim().toLowerCase() === normalizedEmail,
    );
    if (!member) {
      setRemoveError("No group member found with that email.");
      return;
    }

    const userId = String(member?._id ?? member);
    const hasOutstandingSettlement = settlements.some(
      (settlement) =>
        String(settlement.from?._id ?? settlement.from) === userId ||
        String(settlement.to?._id ?? settlement.to) === userId,
    );
    if (hasOutstandingSettlement) {
      setRemoveError("This member can be removed after settlements are done.");
      return;
    }

    try {
      setIsRemoving(true);
      setRemoveError(null);
      await axios.post(
        `${API_URL}/api/v1/groups/${groupId}/remove-member`,
        { userId },
        { withCredentials: true },
      );
      onMemberRemoved(userId);
      setRemoveEmail("");
    } catch (err) {
      setRemoveError(
        err.response?.data?.message ||
          err.message ||
          "Could not remove member.",
      );
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <section role="tabpanel" aria-label="Members">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold">People in this group</h2>
          <p className="mt-0.5 text-sm text-[#8a8f98]">
            Everyone sharing the expenses
          </p>
        </div>
        <span className="whitespace-nowrap rounded-full bg-[#25d390]/10 px-3 py-1 text-xs text-[#25d390]">
          {members.length} members
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#2a2a2d] bg-[#1c1c1e]">
        {isLoadingMembers ? (
          <p className="px-3 py-6 text-center text-sm text-[#8a8f98]">
            Loading members...
          </p>
        ) : membersError ? (
          <p
            className="px-3 py-6 text-center text-sm text-red-400"
            role="alert"
          >
            {membersError}
          </p>
        ) : (
          members.map((member, index) => (
            <EachMember
              key={member?._id ?? member ?? index}
              member={member}
              index={index}
              currentUser={currentUser}
              email={netBalances[index].email}
              netBalance={netBalances[index].netBalance}
              isLoadingSettlements={isLoadingSettlements}
              settlementsError={settlementsError}
              hasLoadedSettlements={hasLoadedSettlements}
            />
          ))
        )}
        {!isLoadingMembers && !membersError && members.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-[#8a8f98]">
            Group members will appear here.
          </p>
        )}
      </div>
      {settlementsError && (
        <p className="mt-2 text-sm text-red-400" role="alert">
          Could not load member balances: {settlementsError}
        </p>
      )}

      <form className="mt-4 flex gap-2" onSubmit={handleAddMember}>
        <input
          type="email"
          placeholder="Email"
          aria-label="Email of friend to add"
          value={addEmail}
          onChange={(event) => setAddEmail(event.target.value)}
          required
          className="h-12 min-w-0 flex-1 rounded-xl border border-[#46474b] bg-[#1c1c1e] px-4 text-white outline-none placeholder:text-[#77777f] focus:border-[#25d390]"
        />
        <button
          type="submit"
          disabled={isAdding || isLoadingMembers || Boolean(membersError)}
          className="h-12 w-24 shrink-0 rounded-xl bg-[#25d390] text-sm font-semibold text-black transition-colors hover:bg-[#20c997] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isAdding ? "Adding..." : "Add"}
        </button>
      </form>
      {addError && (
        <p className="mt-2 text-sm text-red-400" role="alert">
          {addError}
        </p>
      )}
      <form className="mt-4 flex gap-2" onSubmit={handleRemoveMember}>
        <input
          type="email"
          placeholder="Email"
          aria-label="Email of member to remove"
          value={removeEmail}
          onChange={(event) => setRemoveEmail(event.target.value)}
          required
          className="h-12 min-w-0 flex-1 rounded-xl border border-[#46474b] bg-[#1c1c1e] px-4 text-white outline-none placeholder:text-[#77777f] focus:border-[#d32525]"
        />
        <button
          type="submit"
          disabled={
            isRemoving ||
            isLoadingMembers ||
            Boolean(membersError) ||
            isLoadingSettlements ||
            Boolean(settlementsError)
          }
          className="h-12 w-24 shrink-0 rounded-xl bg-[#ff3e3e] text-sm font-semibold text-white transition-colors hover:bg-[#d32525] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRemoving ? "Removing..." : "Remove"}
        </button>
      </form>
      {removeError && (
        <p className="mt-2 text-sm text-red-400" role="alert">
          {removeError}
        </p>
      )}
      {canDeleteGroup && (
        <>
          {!isConfirmingDelete ? (
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(true)}
              className="mt-4 flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-[#2b171a] text-l font-semibold text-red-400 transition-colors hover:border-red-500/60 hover:bg-[#3a1c20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
              </svg>
              <span>DELETE GROUP</span>
            </button>
          ) : (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-[#2b171a] p-3">
              <p className="text-sm font-semibold text-red-200">
                Are you sure?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(false)}
                  disabled={isDeletingGroup}
                  className="rounded-lg border border-[#46474b] px-4 py-2 text-sm text-white transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  No
                </button>
                <button
                  type="button"
                  onClick={onDeleteGroup}
                  disabled={isDeletingGroup}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeletingGroup ? "Deleting..." : "Yes"}
                </button>
              </div>
            </div>
          )}
          {groupDeleteError && (
            <p className="mt-2 text-sm text-red-400" role="alert">
              {groupDeleteError}
            </p>
          )}
        </>
      )}
    </section>
  );
}
