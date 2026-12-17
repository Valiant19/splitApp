import { NavLink, useLocation } from "react-router-dom";
import friendsIcon from "../assets/images/friend.svg";
import friendsIconActive from "../assets/images/friend-green.svg";
import groupIcon from "../assets/images/group.svg";
import groupIconActive from "../assets/images/group-green.svg";

export function Footer() {
  const { pathname } = useLocation();
  return (
    <div className="text-white flex justify-between h-16 items-center pl-10 pr-10 border-t-3 rounded-2xl border-[#1f2022]">
      <NavLink to="/groups" aria-label="Groups" className="flex items-center justify-center">
        <img
          src={pathname.startsWith("/groups") ? groupIconActive : groupIcon}
          alt="Groups"
          className="w-7 h-7"
        />
      </NavLink>
      <NavLink to="/friends" aria-label="Friends" className="flex items-center justify-center">
        <img
          src={pathname === "/friends" ? friendsIconActive : friendsIcon}
          alt="Friends"
          className="w-7 h-7"
        />
      </NavLink>
      <NavLink to="/account" aria-label="Account" className="flex items-center justify-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke={pathname === "/account" || pathname === "/home" ? "#14a671" : "#ffffff"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-7 h-7"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      </NavLink>
    </div>
  );
}
