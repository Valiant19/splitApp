/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Avatar } from "../../components/Avatar";
import { Footer } from "../../components/Footer";
import { convertPaiseToRupee } from "../../utils/formatMoney.js";
import trashIcon from "../../assets/images/trash.svg";

const API_URL = import.meta.env.VITE_API_URL || "https://splitapp-ibw1.onrender.com";

function getMemberName(member) {
  if (typeof member === "string") return member;
  return member?.username || "Group member";
}

function formatAmount(amount) {
  const value = Number(amount);
  return `₹${Number.isFinite(value) ? convertPaiseToRupee(value).toFixed(2) : "0.00"}`;
}

function formatFullDate(date) {
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "Date unavailable";
  return value.toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function TransactionDetailsPage() {
  const navigate = useNavigate();
  const { groupId, transactionId } = useParams();
  const { state } = useLocation();
  const [transaction, setTransaction] = useState(() =>
    state?.transaction?._id === transactionId ? state.transaction : null,
  );
  const [group] = useState(state?.group || null);
  const [isLoading, setIsLoading] = useState(
    state?.transaction?._id !== transactionId,
  );
  const [error, setError] = useState(null);

  useEffect(() => {
    if (state?.transaction?._id === transactionId) {
      return;
    }

    let isActive = true;
    const fetchTransaction = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const { data } = await axios.get(
          `${API_URL}/api/v1/groups/${groupId}/get-transactions`,
          { withCredentials: true },
        );
        const found = (data?.transactions || []).find(
          (item) => String(item._id) === String(transactionId),
        );
        if (!found) {
          throw new Error("This transaction could not be found.");
        }
        if (isActive) setTransaction(found);
      } catch (err) {
        if (isActive) {
          setTransaction(null);
          setError(
            err.response?.data?.message ||
              err.message ||
              "Could not load transaction details.",
          );
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    fetchTransaction();
    return () => {
      isActive = false;
    };
  }, [groupId, state?.transaction, transactionId]);

  const goBack = () => {
    navigate(`/groups/${groupId}`, { state: { group } });
  };
  const payer = transaction?.paidBy;
  const payerName = getMemberName(payer);
  const splits = Array.isArray(transaction?.splits) ? transaction.splits : [];

  const [isDeleting, setIsDeleting] = useState(false);
  const [delErr, setDelErr] = useState(null);

  async function deleteHandler() {
    try {
      setIsDeleting(true);
      setDelErr(null);

      const { data } = await axios.delete(
        `${API_URL}/api/v1/transactions/remove-transaction`,
        { withCredentials: true, data: { transactionId }, },
      );
      console.log("deleted:", data);
      navigate(`/groups/${groupId}`, { state: { group }, replace: true });
    } catch (err) {
      setDelErr(
        err.response?.data?.message ||
          err.message ||
          "Failed to delete transaction.",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex h-dvh flex-col bg-black text-white">
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 pb-4 pt-5">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back to group"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#303034] bg-[#1c1c1e] transition-colors hover:bg-[#29292d]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <img
        onClick={deleteHandler}
          src={trashIcon}
          alt=""
          aria-hidden="true"
          className="h-8 w-7 shrink-0 object-contain"
        />
      </header>

      <main className="groups-body-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-4">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
          {delErr && (
            <p
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              role="alert"
            >
              {delErr}
            </p>
          )}
          {isLoading ? (
            <p className="py-16 text-center text-sm text-[#8a8f98]">
              Loading transaction...
            </p>
          ) : error ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-6 text-center text-sm text-red-300">
              {error}
            </div>
          ) : transaction ? (
            <>
              <section className="relative overflow-hidden rounded-3xl border border-[#2a4038] bg-linear-to-br from-[#153c2e] via-[#10241e] to-[#1b1b1e] px-5 py-7 text-center sm:px-8 sm:py-9">
                <div
                  aria-hidden="true"
                  className="absolute -right-10 -top-14 h-44 w-44 rounded-full bg-[#25d390]/10 blur-2xl"
                />
                <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#25d390]/25 bg-[#25d390]/10 text-[#25d390]">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-7 w-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z" />
                    <path d="M14 3.75v4h4M8.5 12h7M8.5 15.5h7" />
                  </svg>
                </div>
                <p className="relative text-sm font-medium text-[#a5b6ad]">
                  {transaction.description || "Untitled expense"}
                </p>
                <p className="relative mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
                  {formatAmount(transaction.totalAmount)}
                </p>
              </section>

              <section className="rounded-2xl border border-[#2a2a2d] bg-[#1c1c1e] p-4 sm:p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-semibold">Paid by</h2>
                  <span className="rounded-full bg-[#25d390]/10 px-2.5 py-1 text-xs font-medium text-[#25d390]">
                    Full amount
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Avatar name={payerName} className="h-12 w-12 text-base" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{payerName}</p>
                    <p className="mt-0.5 text-sm text-[#8a8f98]">
                      {formatFullDate(transaction.createdAt)}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold">
                    {formatAmount(transaction.totalAmount)}
                  </p>
                </div>
              </section>

              <section className="overflow-hidden rounded-2xl border border-[#2a2a2d] bg-[#1c1c1e]">
                <div className="flex items-start justify-between gap-3 px-4 py-4 sm:px-5">
                  <div>
                    <h2 className="text-base font-semibold">Split details</h2>
                    <p className="mt-1 text-sm text-[#8a8f98]">
                      {splits.length}{" "}
                      {splits.length === 1 ? "person" : "people"} sharing this
                      expense
                    </p>
                  </div>
                  <span className="rounded-full border border-[#343438] px-2.5 py-1 text-xs text-[#b3b3bb]">
                    {transaction.splitType === "PERCENTAGE"
                      ? "By percentage"
                      : "Equally"}
                  </span>
                </div>
                {splits.length > 0 ? (
                  <div className="border-t border-[#2a2a2d]">
                    {splits.map((split, index) => {
                      const memberName = getMemberName(split.user);
                      const isPayer =
                        String(split.user?._id ?? split.user) ===
                        String(payer?._id ?? payer);
                      return (
                        <div
                          key={`${split.user?._id ?? split.user}-${index}`}
                          className={`flex items-center gap-3 px-4 py-3.5 sm:px-5 ${
                            index > 0 ? "border-t border-[#2a2a2d]" : ""
                          }`}
                        >
                          <Avatar
                            name={memberName}
                            className="h-10 w-10 text-xs"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                              {memberName}
                              {isPayer && (
                                <span className="ml-2 text-xs font-normal text-[#8a8f98]">
                                  paid
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 text-xs text-[#8a8f98]">
                              {isPayer ? "Payer's share" : "Share of expense"}
                            </p>
                          </div>
                          <p className="text-sm font-semibold">
                            {formatAmount(split.amountOwed)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="border-t border-[#2a2a2d] px-4 py-5 text-sm text-[#8a8f98]">
                    No split information is available.
                  </p>
                )}
              </section>
            </>
          ) : (
            <p className="py-16 text-center text-sm text-[#8a8f98]">
              Transaction details are unavailable.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
