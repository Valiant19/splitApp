import tripIcon from "../../assets/images/trip-icon.svg";
import { formatMoney } from "../../utils/formatMoney";

export function GroupContainer({ group }) {
  return (
    <div className="flex min-h-20 items-center pl-1 pr-1">
      <img
        src={tripIcon}
        alt="Trip"
        className="h-18 w-18 shrink-0 object-contain mt-0.5"
      />
      <div className="text-white ml-3">
        <div className="text-2xl font-medium">{group.name}</div>
        <div>
          {group.balance > 0 && `owes you ₹${formatMoney(group.balance)}`}
          {group.balance === 0 && "settled up"}
          {group.balance < 0 &&
            `you'll pay ₹${formatMoney(Math.abs(group.balance))}`}
        </div>
      </div>
    </div>
  );
}