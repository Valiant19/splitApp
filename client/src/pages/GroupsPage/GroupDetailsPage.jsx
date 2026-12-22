import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { Footer } from "../../components/Footer";
import { UserContext } from "../../context/UserContext";
import { NewTransactionForm } from "./NewTransactionForm";
import { TransactionsTab } from "./tabs/TransactionsTab.jsx";
import { SettlementsTab } from "./tabs/SettlementsTab.jsx";
import { MembersTab } from "./tabs/MembersTab.jsx";
import arrowLeft from "../../assets/images/arrow-left.svg";
import { convertPaiseToRupee } from "../../utils/formatMoney.js";

const API_URL = import.meta.env.VITE_API_URL || "https://splitapp-ibw1.onrender.com";
const TABS = ["transactions", "settlements", "members"];

function getErrorMessage(err, fallback) {
  return err.response?.data?.message || err.message || fallback;
}

function getId(member) {
  return String(member?._id ?? member);
}

function formatTransaction(txn) {
  const isSettlement = txn.description === "code:settlement";

  return {
    ...txn,
    isSettlement,
    description: isSettlement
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
  };
}

export function GroupDetailsPage() {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const { state } = useLocation();
  const { user } = useContext(UserContext);
  const group = state?.group;
  const [groupMembers, setGroupMembers] = useState([]);
  const [membersGroupId, setMembersGroupId] = useState(null);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [membersError, setMembersError] = useState(null);

  const [activeTab, setActiveTab] = useState("transactions");
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [transactions, setTransactions] = useState([]);
  const [isLoadingTnx, setIsLoadingTnx] = useState(true);
  const [tnxError, setTnxError] = useState(null);

  const [settlements, setSettlements] = useState([]);
  const [settlementsGroupId, setSettlementsGroupId] = useState(null);
  const [isLoadingSettlements, setIsLoadingSettlements] = useState(false);
  const [settlementsError, setSettlementsError] = useState(null);
  const [expandedSettlement, setExpandedSettlement] = useState(null);
  const [settlingKey, setSettlingKey] = useState(null);
  const [settlementActionError, setSettlementActionError] = useState(null);
  const [isDeletingGroup, setIsDeletingGroup] = useState(false);
  const [groupDeleteError, setGroupDeleteError] = useState(null);

  const refreshData = () => setRefreshKey((key) => key + 1);

  // Load transactions
  useEffect(() => {
    if (!groupId || activeTab !== "transactions") return;

    const fetchTransactions = async () => {
      try {
        setIsLoadingTnx(true);
        setTnxError(null);

        const { data } = await axios.get(
          `${API_URL}/api/v1/groups/${groupId}/get-transactions`,
          { withCredentials: true },
        );
        setTransactions((data?.transactions || []).map(formatTransaction));
      } catch (err) {
        setTransactions([]);
        setTnxError(getErrorMessage(err, "Could not load transactions."));
      } finally {
        setIsLoadingTnx(false);
      }
    };

    fetchTransactions();
  }, [groupId, activeTab, refreshKey]);

  useEffect(() => {
    if (
      !groupId ||
      membersGroupId === groupId ||
      (activeTab !== "members" &&
        activeTab !== "settlements" &&
        !showTransactionForm)
    ) {
      return;
    }

    let isCancelled = false;
    const fetchMembers = async () => {
      try {
        setIsLoadingMembers(true);
        setMembersError(null);
        const { data } = await axios.get(
          `${API_URL}/api/v1/groups/${groupId}/get-members`,
          { withCredentials: true },
        );
        if (!isCancelled) {
          setGroupMembers(Array.isArray(data?.members) ? data.members : []);
          setMembersGroupId(groupId);
        }
      } catch (err) {
        if (!isCancelled) {
          setMembersError(getErrorMessage(err, "Could not load group members."));
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingMembers(false);
        }
      }
    };

    fetchMembers();
    return () => {
      isCancelled = true;
    };
  }, [groupId, activeTab, showTransactionForm, membersGroupId]);

  // Load settlements
  useEffect(() => {
    if (
      !groupId ||
      (activeTab !== "settlements" && activeTab !== "members")
    ) {
      return;
    }

    const fetchSettlements = async () => {
      try {
        setIsLoadingSettlements(true);
        setSettlementsError(null);
        setSettlements([]);

        const { data } = await axios.get(
          `${API_URL}/api/v1/groups/${groupId}/get-settlements`,
          { withCredentials: true },
        );
        setSettlements(
          Array.isArray(data?.settlementsList) ? data.settlementsList : [],
        );
        setSettlementsGroupId(groupId);
      } catch (err) {
        setSettlements([]);
        setSettlementsError(getErrorMessage(err, "Could not load settlements."));
        setSettlementsGroupId(groupId);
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
      refreshData();
    } catch (err) {
      setSettlementActionError(
        getErrorMessage(err, "Could not mark this settlement as settled."),
      );
    } finally {
      setSettlingKey(null);
    }
  };

  const handleDeleteGroup = async () => {
    if (!groupId || isDeletingGroup) return;

    try {
      setIsDeletingGroup(true);
      setGroupDeleteError(null);

      const { data: settlementData } = await axios.get(
        `${API_URL}/api/v1/groups/${groupId}/get-settlements`,
        { withCredentials: true },
      );
      if (!Array.isArray(settlementData?.settlementsList)) {
        throw new Error("Could not verify group settlements. Please try again.");
      }

      if (settlementData.settlementsList.length > 0) {
        setGroupDeleteError(
          "Settle all outstanding balances before deleting this group.",
        );
        return;
      }

      await axios.delete(`${API_URL}/api/v1/groups/${groupId}`, {
        withCredentials: true,
        data: { settlementsList: settlementData.settlementsList },
      });

      window.location.assign("/groups");
    } catch (err) {
      setGroupDeleteError(
        getErrorMessage(err, "Could not delete this group. Please try again."),
      );
    } finally {
      setIsDeletingGroup(false);
    }
  };

  // Keep the current user first in the member list.
  const currentUser = user
    ? {
        _id: user._id,
        username: user.username || "You",
        email: user.email || "",
      }
    : null;

  const membersAreLoaded = membersGroupId === groupId;
  const members = membersAreLoaded ? [...groupMembers] : [];
  const hasLoadedSettlements = settlementsGroupId === groupId;

  if (membersAreLoaded && currentUser) {
    const currentUserId = String(currentUser._id);
    const currentUserMember =
      members.find((member) => getId(member) === currentUserId) || currentUser;
    const otherMembers = members.filter(
      (member) => getId(member) !== currentUserId,
    );
    members.splice(0, members.length, currentUserMember, ...otherMembers);
  }

  const handleMemberRemoved = (removedUserId) => {
    setGroupMembers((currentMembers) =>
      currentMembers.filter((member) => getId(member) !== removedUserId),
    );
    refreshData();
  };

  const handleMemberAdded = (member) => {
    setGroupMembers((currentMembers) =>
      currentMembers.some(
        (currentMember) => getId(currentMember) === getId(member),
      )
        ? currentMembers
        : [...currentMembers, member],
    );
    refreshData();
  };

  // memberId -> username, used by the settlements tab
  const memberNames = new Map();
  members.forEach((member) => {
    const id = getId(member);
    const isCurrentUser = id === String(currentUser?._id);
    memberNames.set(
      id,
      member?.username || (isCurrentUser ? currentUser.username : "Group member"),
    );
  });

  const groupName = group?.name || "Group";
  const description =
    group?.description?.trim() || "Shared expenses, settlements and members.";
  const canDeleteGroup =
    Boolean(group && currentUser) &&
    getId(group.createdBy) === String(currentUser._id);

  if (showTransactionForm) {
    if (!membersAreLoaded) {
      return (
        <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-black px-4 text-white">
          <p className={membersError ? "text-red-400" : "text-[#8a8f98]"}>
            {membersError || "Loading group members..."}
          </p>
          <button
            type="button"
            onClick={() => setShowTransactionForm(false)}
            className="rounded-xl border border-[#46474b] px-4 py-2 text-sm"
          >
            Cancel
          </button>
        </div>
      );
    }

    return (
      <NewTransactionForm
        groupId={group?._id}
        members={members}
        currentUser={currentUser}
        onCancel={() => setShowTransactionForm(false)}
        onSuccess={refreshData}
      />
    );
  }

  return (
    <div className="flex h-dvh flex-col bg-black text-white">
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

      <nav
        aria-label="Group sections"
        role="tablist"
        className="mt-3 grid grid-cols-3 border-b border-[#2a2a2d] px-2"
      >
        {TABS.map((tab) => (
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
        {activeTab === "transactions" && (
          <TransactionsTab
            transactions={transactions}
            isLoadingTnx={isLoadingTnx}
            tnxError={tnxError}
            groupId={groupId}
            group={group}
          />
        )}

        {activeTab === "settlements" && (
          <SettlementsTab
            settlements={hasLoadedSettlements ? settlements : []}
            isLoadingSettlements={
              isLoadingSettlements || !hasLoadedSettlements
            }
            settlementsError={hasLoadedSettlements ? settlementsError : null}
            memberNames={memberNames}
            expandedSettlement={expandedSettlement}
            setExpandedSettlement={setExpandedSettlement}
            settlingKey={settlingKey}
            settlementActionError={settlementActionError}
            markSettlementSettled={markSettlementSettled}
          />
        )}

        {activeTab === "members" && (
          <MembersTab
            members={members}
            currentUser={currentUser}
            settlements={hasLoadedSettlements ? settlements : []}
            isLoadingSettlements={isLoadingSettlements}
            settlementsError={hasLoadedSettlements ? settlementsError : null}
            hasLoadedSettlements={hasLoadedSettlements}
            isLoadingMembers={isLoadingMembers}
            membersError={membersError}
            canDeleteGroup={canDeleteGroup}
            isDeletingGroup={isDeletingGroup}
            groupDeleteError={groupDeleteError}
            onDeleteGroup={handleDeleteGroup}
            onMemberRemoved={handleMemberRemoved}
            onMemberAdded={handleMemberAdded}
          />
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