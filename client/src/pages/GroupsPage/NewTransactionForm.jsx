import { Avatar } from "../../components/Avatar";
import checkIcon from "../../assets/images/check.svg";

export function NewTransactionForm({
  groupId,
  members,
  currentUser,
  onCancel,
}) {
  return (
    <div className="h-dvh overflow-y-auto bg-black text-white">
      <div className="mx-auto flex min-h-full w-full max-w-xl flex-col">
        <input type="hidden" name="groupId" value={groupId || ""} />
        <input type="hidden" name="paidBy" value={currentUser?._id || ""} />
        <input type="hidden" name="splitType" value="EQUAL" />

        <header className="grid h-16 grid-cols-[3rem_1fr_3rem] items-center px-4">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel transaction"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <h1 className="text-center text-lg font-semibold">New transaction</h1>
          <button
            type="button"
            aria-label="Submit transaction"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
          >
            <img src={checkIcon} alt="" className="h-6 w-6" />
          </button>
        </header>

        <main className="flex flex-1 flex-col gap-6 px-4 pb-8 pt-5">
          <label className="flex flex-col gap-2 text-sm text-[#a1a1aa]">
            Description
            <input
              type="text"
              name="description"
              placeholder="What was this expense for?"
              className="h-12 rounded-xl border border-[#37373b] bg-[#1c1c1e] px-4 text-base text-white outline-none placeholder:text-[#77777f] focus:border-[#25d390]"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-[#a1a1aa]">
            Total amount
            <div className="flex h-12 items-center rounded-xl border border-[#37373b] bg-[#1c1c1e] px-4 focus-within:border-[#25d390]">
              <span className="mr-2 text-base text-white">₹</span>
              <input
                type="number"
                name="totalAmount"
                min="0"
                step="any"
                placeholder="0.00"
                className="h-full min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-[#77777f]"
              />
            </div>
          </label>

          <div className="rounded-xl border border-[#37373b] bg-[#1c1c1e] px-4 py-3">
            <p className="text-xs text-[#8a8f98]">Paid by</p>
            <p className="mt-1 text-sm font-medium">
              {currentUser?.username || "Current user"}
            </p>
          </div>

          <div className="rounded-xl border border-[#37373b] bg-[#1c1c1e] px-4 py-3">
            <p className="text-xs text-[#8a8f98]">Split type</p>
            <p className="mt-1 text-sm font-medium">Equally</p>
          </div>

          <fieldset>
            <legend className="mb-3 text-sm font-semibold">Split with</legend>
            <div className="overflow-hidden rounded-xl border border-[#37373b] bg-[#1c1c1e]">
              {members.map((member, index) => {
                const memberId =
                  typeof member === "string" ? member : member?._id;
                const name =
                  typeof member === "string"
                    ? "Group member"
                    : member?.username || "Group member";

                return (
                  <label
                    key={memberId || `${name}-${index}`}
                    className={`flex cursor-pointer items-center gap-3 px-4 py-3 ${
                      index > 0 ? "border-t border-[#303034]" : ""
                    }`}
                  >
                    <Avatar name={name} />
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {name}
                      {currentUser &&
                        (String(memberId) === String(currentUser._id) ||
                          name === currentUser.username) && (
                          <span className="ml-2 text-xs text-[#8a8f98]">
                            (You)
                          </span>
                        )}
                    </span>
                    <input
                      type="checkbox"
                      name="splits"
                      value={memberId || ""}
                      className="h-5 w-5 accent-[#25d390]"
                    />
                  </label>
                );
              })}
            </div>
          </fieldset>
        </main>
      </div>
    </div>
  );
}
