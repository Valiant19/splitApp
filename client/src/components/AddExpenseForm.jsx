import tickSvg from "../assets/images/check.svg";
import backSvg from "../assets/images/arrow-left.svg";
import receiptIcon from "../assets/images/receipt-icon.svg";
import rupeeIcon from "../assets/images/rupee-icon.svg";
import { useNavigate } from "react-router-dom";

export function AddExpenseForm() {
  const navigate = useNavigate();
  return (
    <div className="text-white px-3 pt-3 w-full max-w-full overflow-x-hidden">
      <div className="header flex justify-between items-center mb-9">
        <img src={backSvg} alt="Back" onClick={() => navigate("/account")} />
        <div className="text-2xl">Add expense</div>
        <img src={tickSvg} alt="done" onClick={() => navigate("/account")} />
      </div>

      <div className="body">
        <div className="mb-9 flex items-baseline gap-1">
          <span className="shrink-0">
            With <span className="font-bold text-[20px]">you</span> and :
          </span>
          <input
            className="flex-1 min-w-0 bg-transparent outline-none"
            placeholder="Enter names or group"
            type="text"
          />
        </div>

        <div className="px-6 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <img src={receiptIcon} alt="" className="w-10 h-10 shrink-0" />
            <input
              className="flex-1 min-w-0 border-b border-white bg-transparent outline-none"
              placeholder="Enter a description"
              type="text"
            />
          </div>
          <div className="flex items-center gap-2">
            <img src={rupeeIcon} alt="" className="w-10 h-10 shrink-0" />
            <input
              className="flex-1 min-w-0 border-b border-white bg-transparent outline-none"
              placeholder="Enter a description"
              type="text"
            />
          </div>
        </div>

        <div className="flex justify-around mt-10">
          <div>Paid by</div>
          <select name="to-be-decided" id="to-be-decided">
            <option value="you">you</option>
            <option value="richa">richa</option>
          </select>
          <div>and split</div>
          <button className="border rounded-md pr-3 pl-3">equally</button>
        </div>
      </div>
    </div>
  );
}
