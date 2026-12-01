import { useNavigate } from "react-router-dom";
import plusIcon from "../assets/images/plus.svg";
export function AddExpenseButton() {
  const navigate = useNavigate();
  return (
    <>
      <button className="fixed bottom-20 right-4 flex h-16 w-16 items-center justify-center rounded-full bg-[rgb(37,211,144)] text-white" onClick={() => navigate("/add-expense")}>
        <img src={plusIcon} alt="Add" className="h-8 w-8" />
      </button>
    </>
  );
}
