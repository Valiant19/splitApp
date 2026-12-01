import { useState } from "react";
import { formatMoney } from "../../utils/formatMoney";

export function FriendContainer({ friend }) {
  //avatar generator
  const [avatarHue] = useState(() => Math.floor(Math.random() * 360));
  const nameParts = friend.name.trim().split(/\s+/).filter(Boolean);
  const initials =
    nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase()
      : (nameParts[0]?.slice(0, 2).toUpperCase() ?? "");

  return (
    <div className="flex items-center mb-1.5 mt-1.5 pl-1 pr-1">
      <div className="flex items-center">
        <svg
          className="h-14 w-14 shrink-0"
          viewBox="0 0 56 56"
          role="img"
          aria-label={`${friend.name} initials`}
        >
          <circle cx="28" cy="28" r="28" fill={`hsl(${avatarHue} 65% 38%)`} />
          <text
            x="28"
            y="28"
            fill="white"
            fontSize="20"
            fontWeight="bold"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {initials}
          </text>
        </svg>
      </div>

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
