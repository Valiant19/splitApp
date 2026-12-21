import { Avatar } from "../../../components/Avatar";
import { convertPaiseToRupee } from "../../../utils/formatMoney.js";

export function EachMember({
  member,
  index,
  currentUser,
  email,
  netBalance,
  isLoadingSettlements,
  settlementsError,
  hasLoadedSettlements,
}) {
  const name =
    typeof member === "string" ? member : member?.username || "Group member";
  const isCurrentUser =
    currentUser &&
    (String(member?._id ?? member) === String(currentUser._id) ||
      name === currentUser.username);

  return (
    <article
      className={`flex items-center gap-3 px-3.5 py-3 ${
        index > 0 ? "border-t border-[#2a2a2d]" : ""
      }`}
    >
      <Avatar name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-base font-medium">{name}</h3>
          {isCurrentUser && (
            <span className="rounded-full border border-[#25d390] px-2 py-0.5 text-[11px] font-semibold leading-none text-[#25d390]">
              You
            </span>
          )}
        </div>
        {email && (
          <p className="mt-0.5 truncate text-xs text-[#8a8f98]">{email}</p>
        )}
      </div>
      <p
        className={`max-w-[45%] shrink-0 wrap-break-word text-right text-sm font-semibold ${
          isLoadingSettlements || settlementsError || !hasLoadedSettlements
            ? "text-[#8a8f98]"
            : netBalance > 1
              ? "text-[#1fb877]"
              : netBalance < -1
                ? "text-[#ff6b6b]"
                : "text-[#8a8f98]"
        }`}
      >
        {isLoadingSettlements
          ? "Loading balance..."
          : settlementsError
            ? "Balance unavailable"
            : !hasLoadedSettlements
              ? "Open Settlements tab to load balance"
            : netBalance > 1
              ? `gets back ₹ ${convertPaiseToRupee(netBalance)}`
              : netBalance < -1
                ? `owes ₹ ${convertPaiseToRupee(Math.abs(netBalance))}`
                : "settled up"}
      </p>
    </article>
  );
}
