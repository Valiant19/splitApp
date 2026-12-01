import { AddExpenseButton } from "../../components/AddExpenseButton";
import { formatMoney } from "../../utils/formatMoney";
import { FriendContainer } from "./FriendContainer";

const userFriends = [
  {
    userId: "1",
    name: "Devesh Patil",
    balance: +469.92,
  },
  {
    userId: "2",
    name: "Richa Kumar",
    balance: 0,
  },
  {
    userId: "3",
    name: "Roshni Bajaj",
    balance: -100.12,
  },
  {
    userId: "3",
    name: "Viraj Sharma",
    balance: +100,
  },
  {
    userId: "1",
    name: "Devesh Patil",
    balance: +469.92,
  },
  {
    userId: "2",
    name: "Richa Kumar",
    balance: 0,
  },
  {
    userId: "3",
    name: "Roshni Bajaj",
    balance: -100.12,
  },
  {
    userId: "3",
    name: "Viraj Sharma",
    balance: +100,
  },
];

export function FriendsBody({ netBalance }) {
  return (
    <div className="friends-body-scroll min-h-0 flex-1 relative overflow-y-auto pl-3 pr-3 bg-black">
      {netBalance >= 0 && (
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
      )}
      {netBalance < 0 && (
        <div className="bg-[#1b1a1d] border-2 border-[#46474b] rounded-2xl p-4 text-center text-[#7b7d83] text-xl">
          Overall, you owe{" "}
          <div className="text-[#14ab73] font-bold text-3xl">
            ₹ {Math.abs(netBalance).toFixed(2)}
          </div>
        </div>
      )}
      <div className="bg-[#1b1a1d] border-2 rounded-2xl pl-2 pr-2 pt-2 pb-2 flex flex-col gap-1 mt-4">
        {userFriends.map((friend, index) => {
          return (
            <div key={friend.userId}>
              {index > 0 && (
                <div aria-hidden="true" className="h-px bg-white/20" />
              )}
              <FriendContainer friend={friend} />
            </div>
          );
        })}
      </div>
      <div className="h-4"></div>
      <AddExpenseButton />
    </div>
  );
}
