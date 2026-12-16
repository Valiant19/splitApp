import { useEffect, useState } from "react";
import { AddExpenseButton } from "../../components/AddExpenseButton";
import { formatMoney } from "../../utils/formatMoney";
import { GroupContainer } from "./GroupContainer";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export function GroupsBody() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  async function loadGroups() {
    try {
      const res = await axios.get(`${API_URL}/api/v1/groups/get-groups`, {withCredentials: true});
      const groups = res.data.groups.map((group) => {
        return { ...group, balance: 0 };
      });
      setGroups(groups);
    } catch (err) {
      console.log("groups error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  loadGroups();
}, []);

  // add up the balance of every group
  let netBalance = 0;
  groups.forEach((group) => {
    netBalance = netBalance + group.balance;
  });

  return (
    <div className="groups-body-scroll min-h-0 flex-1 relative overflow-y-auto pl-3 pr-3 bg-black">
      <div className="bg-[#1b1a1d] border-2 border-[#46474b] rounded-2xl p-4 text-center text-[#7b7d83] text-xl">
        {netBalance > 0 && (
          <>
            Overall, you are owed{" "}
            <div className="text-[#14ab73] font-bold text-3xl">
              ₹ {formatMoney(netBalance)}
            </div>
          </>
        )}
        {netBalance < 0 && (
          <>
            Overall, you owe{" "}
            <div className="text-[#e5484d] font-bold text-3xl">
              ₹ {formatMoney(Math.abs(netBalance))}
            </div>
          </>
        )}
        {netBalance === 0 && <>You are all settled up</>}
      </div>

      <div className="bg-[#1b1a1d] border-2 rounded-2xl pl-2 pr-2 pt-2 pb-2 flex flex-col gap-1 mt-4">
        {loading && <p className="text-white p-3">Loading groups...</p>}

        {error && <p className="text-[#e5484d] p-3">{error}</p>}

        {!loading && !error && groups.length === 0 && (
          <p className="text-[#7b7d83] p-3 text-center">
            You are not in any groups yet.
          </p>
        )}

        {groups.map((group, index) => {
          return (
            <div key={group._id}>
              {index > 0 && (
                <div aria-hidden="true" className="h-px bg-white/20" />
              )}
              <GroupContainer group={group} />
            </div>
          );
        })}
      </div>

      <div className="h-3"></div>
      <AddExpenseButton />
    </div>
  );
}
