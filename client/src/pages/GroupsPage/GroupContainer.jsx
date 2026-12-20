import tripIcon from "../../assets/images/trip-icon.svg";
import { Link } from "react-router-dom";

export function GroupContainer({ group }) {
  return (
    <Link
      to={`/groups/${group._id}`}
      state={{ group }}
      className="flex min-h-20 items-center rounded-xl pl-1 pr-1 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-[#25d390]"
      aria-label={`Open ${group.name}`}
    >
      <img
        src={tripIcon}
        alt=""
        className="mt-0.5 h-18 w-18 shrink-0 object-contain"
      />
      <div className="ml-3 text-white">
        <div className="text-2xl font-medium">{group.name}</div>
        <div>
          <div
            className={
              group.isSettled
                ? "text-[#25d390]"
                : "text-red-400"
            }
          >
            {group.isSettled ? "settled" : "not settled"}
          </div>
        </div>
      </div>
      <span className="ml-auto pr-2 text-2xl text-[#7b7d83]" aria-hidden="true">
        ›
      </span>
    </Link>
  );
}