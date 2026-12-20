import { EachTransaction } from "../individual_list_items/EachTransaction";

export function TransactionsTab({
  transactions,
  isLoadingTnx,
  tnxError,
  groupId,
  group,
}) {
  return (
    <section role="tabpanel" aria-label="Transactions">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold">Group activity</h2>
          <p className="mt-0.5 text-sm text-[#8a8f98]">
            Recent shared expenses
          </p>
        </div>
      </div>
      {isLoadingTnx ? (
        <p className="py-6 text-center text-sm text-[#8a8f98]">
          Loading transactions...
        </p>
      ) : tnxError ? (
        <p className="py-6 text-center text-sm text-red-400">{tnxError}</p>
      ) : transactions.length === 0 ? (
        <p className="py-6 text-center text-sm text-[#8a8f98]">
          No transactions yet.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#2a2a2d] bg-[#1c1c1e]">
          {transactions.map((transaction, index) => (
            <EachTransaction
              key={transaction._id || `${transaction.description}-${index}`}
              transaction={transaction}
              index={index}
              groupId={groupId}
              group={group}
            />
          ))}
        </div>
      )}
    </section>
  );
}
