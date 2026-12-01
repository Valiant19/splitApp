import { AddExpenseButton } from "../../components/AddExpenseButton";
import { formatMoney } from "../../utils/formatMoney";
import { GroupContainer } from "./GroupContainer";

const userGroups = [
  {
    groupId: "1",
    name: "Aizawl Trip",
    balance: +469.92,
  },
  {
    groupId: "2",
    name: "Haflong Trip",
    balance: +469.92,
  },
  {
    groupId: "3",
    name: "Date 1",
    balance: +469.92,
  },
  {
    groupId: "4",
    name: "shillong Trip",
    balance: +469.92,
  },
  {
    groupId: "5",
    name: "sikkim Trip",
    balance: +469.92,
  },
  {
    groupId: "6",
    name: "Date 2",
    balance: +469.92,
  },
];

export function GroupsBody({ netBalance }) {
  return (
    <div className="groups-body-scroll min-h-0 flex-1 relative overflow-y-auto pl-3 pr-3 bg-black">
      {
        <div className="bg-[#1b1a1d] border-2 border-[#46474b] rounded-2xl p-4 text-center text-[#7b7d83] text-xl">
          {netBalance >= 0 && (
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
              <div className="text-[#14ab73] font-bold text-3xl">
                ₹ {formatMoney(netBalance)}
              </div>
            </>
          )}
        </div>
      }
      <div className="bg-[#1b1a1d] border-2 rounded-2xl pl-2 pr-2 pt-2 pb-2 flex flex-col gap-1 mt-4">
        {userGroups.map((group, index) => {
          return (
            <div key={group.groupId}>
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
