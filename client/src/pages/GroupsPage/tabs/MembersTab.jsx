import { EachMember } from "../individual_list_items/EachMember";

export function MembersTab({ members, currentUser }) {
  return (
    <section role="tabpanel" aria-label="Members">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold">People in this group</h2>
          <p className="mt-0.5 text-sm text-[#8a8f98]">
            Everyone sharing the expenses
          </p>
        </div>
        <span className="whitespace-nowrap rounded-full bg-[#25d390]/10 px-3 py-1 text-xs text-[#25d390]">
          {members.length} members
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#2a2a2d] bg-[#1c1c1e]">
        {members.map((member, index) => (
          <EachMember
            key={member?._id ?? member ?? index}
            member={member}
            index={index}
            currentUser={currentUser}
          />
        ))}
        {members.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-[#8a8f98]">
            Group members will appear here.
          </p>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          type="text"
          placeholder="Username"
          aria-label="Username to add"
          className="h-12 min-w-0 flex-1 rounded-xl border border-[#46474b] bg-[#1c1c1e] px-4 text-white outline-none placeholder:text-[#77777f] focus:border-[#25d390]"
        />
        <button
          type="button"
          className="h-12 w-24 shrink-0 rounded-xl bg-[#25d390] text-sm font-semibold text-black transition-colors hover:bg-[#20c997]"
        >
          Add
        </button>
      </div>
      <div className="mt-4 flex gap-2">
        <input
          type="text"
          placeholder="Username"
          aria-label="Username to add"
          className="h-12 min-w-0 flex-1 rounded-xl border border-[#46474b] bg-[#1c1c1e] px-4 text-white outline-none placeholder:text-[#77777f] focus:border-[#d32525]"
        />
        <button
          type="button"
          className="h-12 w-24 shrink-0 rounded-xl bg-[#ff3e3e] text-sm font-semibold text-white transition-colors hover:bg-[#d32525]"
        >
          Remove
        </button>
      </div>
    </section>
  );
}
