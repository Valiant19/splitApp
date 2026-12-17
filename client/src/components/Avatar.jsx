const avatarColors = [
  "bg-[#1e88a8]",
  "bg-[#2478a6]",
  "bg-[#6b21a8]",
  "bg-[#0f9d9a]",
  "bg-[#c2410c]",
];

function getInitials(name) {
  return (typeof name === "string" ? name.trim() : "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getAvatarColor(name) {
  const firstCharacter =
    typeof name === "string" ? name.trim().charCodeAt(0) || 0 : 0;
  return avatarColors[firstCharacter % avatarColors.length];
}

export function Avatar({ name, className = "h-11 w-11 text-sm" }) {
  return (
    <div
      role="img"
      aria-label={`${name || "User"} initials`}
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${className} ${getAvatarColor(name)}`}
    >
      {getInitials(name) || "?"}
    </div>
  );
}
