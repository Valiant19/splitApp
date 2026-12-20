import { Avatar } from "../../components/Avatar";
import chevronDown from "../../assets/images/chevron-down.svg";
import { convertPaiseToRupee } from "../../utils/formatMoney.js";

export function EachSettlement({
  settlement,
  index,
  memberNames,
  expandedSettlement,
  setExpandedSettlement,
  settlingKey,
  settlementActionError,
  markSettlementSettled,
}) {
  const fromName = memberNames.get(String(settlement.from)) || "Group member";
  const toName = memberNames.get(String(settlement.to)) || "Group member";
  const settlementKey = `${settlement.from}-${settlement.to}`;
  const isExpanded = expandedSettlement === settlementKey;
  const isSettling = settlingKey === settlementKey;

  return (
    <article className={index > 0 ? "border-t border-[#2a2a2d]" : ""}>
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() =>
          setExpandedSettlement(isExpanded ? null : settlementKey)
        }
        className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white/4 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#25d390]"
      >
        <Avatar name={fromName} />
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-medium">
            {fromName} <span className="text-[#8a8f98]">pays</span> {toName}
          </h3>
        </div>
        <p className="shrink-0 text-base font-semibold text-[#25d390]">
          ₹ {convertPaiseToRupee(settlement.amount)}
        </p>
        <img
          src={chevronDown}
          alt=""
          className={`h-4 w-4 transition-transform ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>
      {isExpanded && (
        <div className="px-3.5 pb-3">
          <button
            type="button"
            disabled={isSettling}
            onClick={() => markSettlementSettled(settlement, settlementKey)}
            className="w-full rounded-xl bg-[#25d390] px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-[#20c997] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSettling ? "Marking settled..." : "Mark settled"}
          </button>
          {settlementActionError && (
            <p className="mt-2 text-sm text-red-400" role="alert">
              {settlementActionError}
            </p>
          )}
        </div>
      )}
    </article>
  );
}