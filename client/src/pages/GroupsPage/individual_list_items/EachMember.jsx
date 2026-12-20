import { Avatar } from "../../../components/Avatar";

export function EachMember({ member, index, currentUser }) {
  const name =
    typeof member === "string" ? member : member?.username || "Group member";
  const isCurrentUser =
    currentUser &&
    (String(member?._id ?? member) === String(currentUser._id) ||
      name === currentUser.username);

  return (
    <article
      className={`flex items-center gap-3 px-3.5 py-3 ${
        index > 0 ? "border-t border-[#2a2a2d]" : ""
      }`}
    >
      <Avatar name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-base font-medium">{name}</h3>
          {isCurrentUser && (
            <span className="rounded-full border border-[#25d390] px-2 py-0.5 text-[11px] font-semibold leading-none text-[#25d390]">
              You
            </span>
          )}
        </div>
        <p className="mt-0.5 text-sm font-semibold text-[#1fb877]">
          settled up
        </p>
      </div>
    </article>
  );
}
