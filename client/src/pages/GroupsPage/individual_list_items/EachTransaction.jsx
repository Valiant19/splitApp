import { Link } from "react-router-dom";
import { Avatar } from "../../../components/Avatar";

export function EachTransaction({ transaction, index, groupId, group }) {
  return (
    <Link
      to={`/groups/${groupId}/transactions/${transaction._id}`}
      state={{ transaction, group }}
      aria-label={`View details for ${transaction.description}`}
      className={`flex items-center gap-3 px-3.5 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#25d390] ${
        transaction.isSettlement
          ? "border-l-2 border-l-[#25d390] bg-[#25d390]/10 hover:bg-[#25d390]/15"
          : "hover:bg-white/4"
      } ${index > 0 ? "border-t border-[#2a2a2d]" : ""}`}
    >
      <Avatar name={transaction.description} />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-medium">
          {transaction.description}
        </h3>
        <p className="mt-0.5 text-sm text-[#8a8f98]">
          {transaction.paidByName} paid · {transaction.date}
        </p>
      </div>
      <p className="shrink-0 text-base font-semibold">
        {transaction.totalAmountDisplay}
      </p>
      <span className="text-xl text-[#77777f]" aria-hidden="true">
        ›
      </span>
    </Link>
  );
}
