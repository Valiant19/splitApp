import { Avatar } from "../../components/Avatar";
import { formatMoney } from "../../utils/formatMoney";

export function FriendContainer({ friend }) {
  return (
    <div className="flex items-center mb-1.5 mt-1.5 pl-1 pr-1">
      <Avatar name={friend.name} className="h-14 w-14 text-xl" />

      <div className="ml-3">
        <div className="text-[18px] text-white">{friend.name}</div>
        <div className="text-[#16ac72] font-medium">
          {friend.balance > 0 && `owes you ₹${formatMoney(friend.balance)}`}
          {friend.balance === 0 && "settled up"}
          {friend.balance < 0 && `you'll pay ₹${formatMoney(friend.balance)}`}
        </div>
      </div>
    </div>
  );
}
