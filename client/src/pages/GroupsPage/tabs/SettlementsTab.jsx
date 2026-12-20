import { EachSettlement } from "../individual_list_items/EachSettlement";

export function SettlementsTab({
  settlements,
  isLoadingSettlements,
  settlementsError,
  memberNames,
  expandedSettlement,
  setExpandedSettlement,
  settlingKey,
  settlementActionError,
  markSettlementSettled,
}) {
  return (
    <section role="tabpanel" aria-label="Settlements">
      <div className="mb-3">
        <h2 className="text-lg font-semibold">Settlements</h2>
        <p className="mt-0.5 text-sm text-[#8a8f98]">
          Payments made in this group
        </p>
      </div>
      {isLoadingSettlements ? (
        <p className="py-6 text-center text-sm text-[#8a8f98]">
          Loading settlements...
        </p>
      ) : settlementsError ? (
        <p className="py-6 text-center text-sm text-red-400">
          {settlementsError}
        </p>
      ) : settlements.length === 0 ? (
        <p className="py-6 text-center text-sm text-[#8a8f98]">
          No settlements needed.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#2a2a2d] bg-[#1c1c1e]">
          {settlements.map((settlement, index) => (
            <EachSettlement
              key={`${settlement.from}-${settlement.to}`}
              settlement={settlement}
              index={index}
              memberNames={memberNames}
              expandedSettlement={expandedSettlement}
              setExpandedSettlement={setExpandedSettlement}
              settlingKey={settlingKey}
              settlementActionError={settlementActionError}
              markSettlementSettled={markSettlementSettled}
            />
          ))}
        </div>
      )}
    </section>
  );
}
