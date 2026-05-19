type BasicUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  profileImage?: {
    url?: string | null;
  } | null;
};

export const getUserDisplayName = (user?: BasicUser | null) =>
  user?.name?.trim() || user?.email?.trim() || "Admin User";

export const getUserAvatarSrc = (user?: BasicUser | null) =>
  user?.image || user?.profileImage?.url || null;

export const getUserInitials = (value?: string | null) => {
  const source = value?.trim();

  if (!source) return "IT";

  const words = source.split(/\s+/).filter(Boolean);

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};
