import { Avatar } from "../../components/Avatar";

export function FriendContainer({ friend }) {
  return (
    <div className="flex items-center mb-1.5 mt-1.5 pl-1 pr-1">
      <Avatar name={friend.name} className="h-14 w-14 text-xl" />

      <div className="ml-3">
        <div className="text-[18px] text-white">{friend.name}</div>
        <div className="text-[#16ac72] font-medium">
          {friend.email}
        </div>
      </div>
    </div>
  );
}
