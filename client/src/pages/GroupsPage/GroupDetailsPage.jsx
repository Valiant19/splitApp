import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Footer } from "../../components/Footer";
import { Avatar } from "../../components/Avatar";
import { UserContext } from "../../context/UserContext";
import { NewTransactionForm } from "./NewTransactionForm";
import arrowLeft from "../../assets/images/arrow-left.svg";
import chevronDown from "../../assets/images/chevron-down.svg";
import axios from "axios";
import { convertPaiseToRupee } from "../../utils/formatMoney.js";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const tabs = ["transactions", "settlements", "members"];

export function GroupDetailsPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user } = useContext(UserContext);
  const group = state?.group;
  const [activeTab, setActiveTab] = useState("transactions");
  const [showTransactionForm, setShowTransactionForm] = useState(false);

  const [transactions, setTransactions] = useState([]);
  const [isLoadingTnx, setIsLoadingTnx] = useState(true);
  const [tnxError, setTnxError] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [isLoadingSettlements, setIsLoadingSettlements] = useState(false);
  const [settlementsError, setSettlementsError] = useState(null);
  const [expandedSettlement, setExpandedSettlement] = useState(null);
  const [settlingKey, setSettlingKey] = useState(null);
  const [settlementActionError, setSettlementActionError] = useState(null);

  const [refreshKey, setRefreshKey] = useState(false);

  //get transaction details
  const { groupId } = useParams();
  useEffect(() => {
    if (!groupId) {
      return;
    }

    const fetchTransactions = async () => {
      try {
        setIsLoadingTnx(true);
        setTnxError(null);

        const { data } = await axios.get(
          `${API_URL}/api/v1/groups/${groupId}/get-transactions`,
          { withCredentials: true },
        );

        const txnList = (data?.transactions || []).map((txn) => ({
          ...txn,
          isSettlement: txn.description === "code:settlement",
          description:
            txn.description === "code:settlement"
              ? "Settlement"
              : txn.description || "Untitled expense",
          paidByName: txn.paidBy?.username || txn.paidBy || "Unknown",
          date:
            txn.date ||
            new Date(txn.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            }),
          totalAmountDisplay: txn.totalAmount
            ? `₹ ${convertPaiseToRupee(txn.totalAmount)}`
            : "₹ 0",
        }));

        setTransactions(txnList);
      } catch (err) {
        setTransactions([]);
        setTnxError(
          err.response?.data?.message ||
            err.message ||
            "Could not load transactions.",
        );
      } finally {
        setIsLoadingTnx(false);
      }
    };

    fetchTransactions();
  }, [groupId, refreshKey]);

  useEffect(() => {
    if (!groupId || activeTab !== "settlements") {
      return;
    }

    const fetchSettlements = async () => {
      try {
        setIsLoadingSettlements(true);
        setSettlementsError(null);

        const { data } = await axios.get(
          `${API_URL}/api/v1/groups/${groupId}/get-settlements`,
          { withCredentials: true },
        );
        setSettlements(
          Array.isArray(data?.settlementsList) ? data.settlementsList : [],
        );
      } catch (err) {
        setSettlements([]);
        setSettlementsError(
          err.response?.data?.message ||
            err.message ||
            "Could not load settlements.",
        );
      } finally {
        setIsLoadingSettlements(false);
      }
    };

    fetchSettlements();
  }, [groupId, activeTab, refreshKey]);

  const markSettlementSettled = async (settlement, settlementKey) => {
    try {
      setSettlingKey(settlementKey);
      setSettlementActionError(null);
      await axios.post(
        `${API_URL}/api/v1/transactions/${groupId}/add-settlement`,
        {
          totalAmount: settlement.amount,
          paidBy: settlement.from,
          paidTo: settlement.to,
        },
        { withCredentials: true },
      );
      setExpandedSettlement(null);
      setRefreshKey((prev) => !prev);
    } catch (err) {
      setSettlementActionError(
        err.response?.data?.message ||
          err.message ||
          "Could not mark this settlement as settled.",
      );
    } finally {
      setSettlingKey(null);
    }
  };

  const currentUser = user
    ? {
        _id: user._id,
        username: user.username || "You",
      }
    : null;
  const members = Array.isArray(group?.members) ? [...group.members] : [];

  if (
    currentUser &&
    !members.some(
      (member) =>
        String(member?._id ?? member) === String(currentUser._id) ||
        member?.username === currentUser.username,
    )
  ) {
    members.unshift(currentUser);
  }

  const memberNames = new Map(
    members.map((member) => {
      const memberId = String(member?._id ?? member);
      return [
        memberId,
        member?.username ||
          (memberId === String(currentUser?._id)
            ? currentUser.username
            : "Group member"),
      ];
    }),
  );

  const groupName = group?.name || "Group";
  const description =
    group?.description?.trim() || "Shared expenses, settlements and members.";

  if (showTransactionForm) {
    return (
      <NewTransactionForm
        groupId={group?._id}
        members={members}
        currentUser={currentUser}
        onCancel={() => setShowTransactionForm(false)}
        onSuccess={() => setRefreshKey((prev) => !prev)}
      />
    );
  } else {
    return (
      <div className="flex h-dvh flex-col bg-black text-white">
        {/* Header */}
        <header className="px-4 pb-2 pt-4">
          <button
            type="button"
            onClick={() => navigate("/groups")}
            aria-label="Back to groups"
            className="mb-3 flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/10"
          >
            <img src={arrowLeft} alt="" className="h-6 w-6" />
          </button>
          <h1 className="truncate text-2xl font-bold">{groupName}</h1>
          <p className="mt-1 text-sm text-[#8a8f98]">{description}</p>
        </header>

        {/* Tabs in one row */}
        <nav
          aria-label="Group sections"
          role="tablist"
          className="mt-3 grid grid-cols-3 border-b border-[#2a2a2d] px-2"
        >
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 px-1 pb-3 pt-2 text-sm font-semibold capitalize transition-colors ${
                activeTab === tab
                  ? "border-[#25d390] text-[#25d390]"
                  : "border-transparent text-[#8a8f98]"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        <main className="groups-body-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-5 pt-5">
          {/* TRANSACTIONS */}
          {activeTab === "transactions" && (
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
                <p className="py-6 text-center text-sm text-red-400">
                  {tnxError}
                </p>
              ) : transactions.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#8a8f98]">
                  No transactions yet.
                </p>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-[#2a2a2d] bg-[#1c1c1e]">
                  {transactions.map((transaction, index) => (
                    <Link
                      key={transaction._id || `${transaction.description}-${index}`}
                      to={`/groups/${groupId}/transactions/${transaction._id}`}
                      state={{ transaction, group }}
                      aria-label={`View details for ${transaction.description}`}
                      className={`flex items-center gap-3 px-3.5 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#25d390] ${
                        transaction.isSettlement
                          ? "border-l-2 border-l-[#25d390] bg-[#25d390]/10 hover:bg-[#25d390]/15"
                          : "hover:bg-white/4"
                      } ${index > 0 ? "border-t border-[#2a2a2d]" : ""}`}
                    >
                      <Avatar name={transaction.paidByName} />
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
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SETTLEMENTS */}
          {activeTab === "settlements" && (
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
                  {settlements.map((settlement, index) => {
                    const fromName =
                      memberNames.get(String(settlement.from)) || "Group member";
                    const toName =
                      memberNames.get(String(settlement.to)) || "Group member";
                    const settlementKey = `${settlement.from}-${settlement.to}`;
                    const isExpanded = expandedSettlement === settlementKey;
                    const isSettling = settlingKey === settlementKey;

                    return (
                      <article
                        key={settlementKey}
                        className={
                          index > 0 ? "border-t border-[#2a2a2d]" : ""
                        }
                      >
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedSettlement(
                              isExpanded ? null : settlementKey,
                            )
                          }
                          className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-white/4 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#25d390]"
                        >
                          <Avatar name={fromName} />
                          <div className="min-w-0 flex-1">
                            <h3 className="text-base font-medium">
                              {fromName}{" "}
                              <span className="text-[#8a8f98]">pays</span>{" "}
                              {toName}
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
                              onClick={() =>
                                markSettlementSettled(settlement, settlementKey)
                              }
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
                  })}
                </div>
              )}
            </section>
          )}

          {/* MEMBERS */}
          {activeTab === "members" && (
            <section role="tabpanel" aria-label="Members">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold">
                    People in this group
                  </h2>
                  <p className="mt-0.5 text-sm text-[#8a8f98]">
                    Everyone sharing the expenses
                  </p>
                </div>
                <span className="whitespace-nowrap rounded-full bg-[#25d390]/10 px-3 py-1 text-xs text-[#25d390]">
                  {members.length} members
                </span>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#2a2a2d] bg-[#1c1c1e]">
                {members.map((member, index) => {
                  const name =
                    typeof member === "string"
                      ? member
                      : member?.username || "Group member";
                  const isCurrentUser =
                    currentUser &&
                    (String(member?._id ?? member) ===
                      String(currentUser._id) ||
                      name === currentUser.username);

                  return (
                    <article
                      key={member?._id ?? member ?? index}
                      className={`flex items-center gap-3 px-3.5 py-3 ${
                        index > 0 ? "border-t border-[#2a2a2d]" : ""
                      }`}
                    >
                      <Avatar name={name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="truncate text-base font-medium">
                            {name}
                          </h3>
                          {isCurrentUser && (
                            <span className="rounded-full border border-[#25d390] px-2 py-0.5 text-[11px] font-semibold leading-none text-[#25d390]">
                              You
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-semibold text-[#1fb877]">
                          settled up
                        </p>
                      </div>
                    </article>
                  );
                })}
                {members.length === 0 && (
                  <p className="px-3 py-6 text-center text-sm text-[#8a8f98]">
                    Group members will appear here.
                  </p>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Username"
                  aria-label="Username to add"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-[#46474b] bg-[#1c1c1e] px-4 text-white outline-none placeholder:text-[#77777f] focus:border-[#25d390]"
                />
                <button
                  type="button"
                  className="h-12 w-24 shrink-0 rounded-xl bg-[#25d390] text-sm font-semibold text-black transition-colors hover:bg-[#20c997]"
                >
                  Add
                </button>
              </div>
              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Username"
                  aria-label="Username to add"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-[#46474b] bg-[#1c1c1e] px-4 text-white outline-none placeholder:text-[#77777f] focus:border-[#d32525]"
                />
                <button
                  type="button"
                  className="h-12 w-24 shrink-0 rounded-xl bg-[#ff3e3e] text-sm font-semibold text-white transition-colors hover:bg-[#d32525]"
                >
                  Remove
                </button>
              </div>
            </section>
          )}
        </main>

        {activeTab === "transactions" && (
          <button
            type="button"
            aria-label="Add transaction"
            onClick={() => setShowTransactionForm(true)}
            className="fixed bottom-20 right-4 flex h-16 w-16 items-center justify-center rounded-full bg-[rgb(37,211,144)] text-white shadow-lg"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-7 w-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        )}

        <Footer />
      </div>
    );
  }
}
