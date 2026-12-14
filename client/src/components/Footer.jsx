import { NavLink, useLocation } from "react-router-dom";
import homeIcon from "../assets/images/home.svg";
import homeIconActive from "../assets/images/home-green.svg";
import friendsIcon from "../assets/images/friend.svg";
import friendsIconActive from "../assets/images/friend-green.svg";
import groupIcon from "../assets/images/group.svg";
import groupIconActive from "../assets/images/group-green.svg";

export function Footer() {
  const { pathname } = useLocation();
  return (
    <div className="text-white flex justify-between h-16 items-center pl-10 pr-10 border-t-3 rounded-2xl border-[#1f2022]">
      <NavLink to="/home" className="flex items-center justify-center">
        <img
          src={pathname === "/home" ? homeIconActive : homeIcon}
          alt="homeIcon"
          className="w-7 h-7"
        />
      </NavLink>
      <NavLink to="/friends" className="flex items-center justify-center">
        <img
          src={pathname === "/friends" ? friendsIconActive : friendsIcon}
          alt="friendsIcon"
          className="w-7 h-7"
        />
      </NavLink>
      <NavLink to="/groups" className="flex items-center justify-center">
        <img
          src={pathname === "/groups" ? groupIconActive : groupIcon}
          alt="groupIcon"
          className="w-7 h-7"
        />
      </NavLink>
    </div>
  );
}
