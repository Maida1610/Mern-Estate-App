import { avatarOf, DEFAULT_AVATAR } from "../utils/format";

export default function Avatar({ user, src, className = "h-9 w-9" }) {
  return (
    <img
      src={src || avatarOf(user)}
      alt={user?.username ? `${user.username}'s photo` : "Profile photo"}
      onError={(e) => { if (!e.currentTarget.src.endsWith(DEFAULT_AVATAR)) e.currentTarget.src = DEFAULT_AVATAR; }}
      className={`${className} rounded-full border border-line bg-brand-soft object-cover`}
    />
  );
}
