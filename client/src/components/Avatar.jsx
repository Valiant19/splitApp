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
  const text = typeof name === "string" ? name.trim().toLowerCase() : "";
  const letterNumber = text.charCodeAt(0) - 97; // a = 0, b = 1, c = 2 ...

  // Not a letter a-z (number, symbol, empty name) -> use the first color
  if (!(letterNumber >= 0 && letterNumber < 26)) {
    return avatarColors[0];
  }

  const group = Math.floor(letterNumber / 2); // a,b = 0 | c,d = 1 | e,f = 2 ...
  return avatarColors[group % avatarColors.length];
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
