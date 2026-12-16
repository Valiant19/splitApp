import { Link } from "react-router-dom";
import searchIcon from "../assets/images/search-white.svg";
import personAddIcon from "../assets/images/person-add.svg";
import grpAdd from "../assets/images/group-add.svg";

export function Header({page}) {
  return (
    <div className="bg-[#000000] text-white flex justify-end h-16 items-center pl-3 pr-3 gap-3">
      <div className="mr-auto text-[30px] font-bold font">
        {page}
      </div>
      {page !== "Account" && <img src={searchIcon} alt="Search" className="w-6 h-6"/>}
      {page==="groupsPage" && <img src={personAddIcon} alt="personAddIcon" className="w-8 h-8"/>}
      {page==="Groups" && (
        <Link to="/add-group" aria-label="Add group">
          <img src={grpAdd} alt="" className="w-8 h-8"/>
        </Link>
      )}
    </div>
  );
}
