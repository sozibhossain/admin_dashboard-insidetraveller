"use client";

import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  getUserAvatarSrc,
  getUserDisplayName,
  getUserInitials,
} from "@/lib/profile";

interface UserProfileSummaryProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

export function UserProfileSummary({
  compact = false,
  inverted = false,
  className,
}: UserProfileSummaryProps) {
  const { data: session } = useSession();
  const user = session?.user;
  const name = getUserDisplayName(user);
  const email = user?.email || "No email address";
  const phone = user?.phoneNumber || "No phone number";
  const imageSrc = getUserAvatarSrc(user) || undefined;
  const initials = getUserInitials(name);
  const role = user?.role
    ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}`
    : "Admin";
  const verificationLabel = user?.isEmailVerified
    ? "Email verified"
    : "Email unverified";

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-full border px-3 py-1.5",
          inverted
            ? "border-white/10 bg-white/5 text-white"
            : "border-slate-200 bg-white text-slate-900",
          className
        )}
      >
        <Avatar size="sm">
          <AvatarImage src={imageSrc} alt={name} />
          <AvatarFallback
            className={cn(
              inverted
                ? "bg-[#D4A646]/15 text-[#F7D98B]"
                : "bg-[#313847] text-white"
            )}
          >
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{name}</p>
          <p
            className={cn(
              "truncate text-xs",
              inverted ? "text-white/60" : "text-slate-500"
            )}
          >
            {role}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border p-4",
        inverted
          ? "border-white/10 bg-white/5 text-white"
          : "border-slate-200 bg-slate-50 text-slate-900",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          <AvatarImage src={imageSrc} alt={name} />
          <AvatarFallback
            className={cn(
              inverted
                ? "bg-[#D4A646]/15 text-[#F7D98B]"
                : "bg-[#313847] text-white"
            )}
          >
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-semibold">{name}</p>
          <p
            className={cn(
              "truncate text-sm",
              inverted ? "text-white/65" : "text-slate-500"
            )}
          >
            {email}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span
          className={cn(
            "rounded-full px-2.5 py-1 font-medium",
            inverted
              ? "bg-[#D4A646]/15 text-[#F7D98B]"
              : "bg-[#313847] text-white"
          )}
        >
          {role}
        </span>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 font-medium",
            user?.isEmailVerified
              ? inverted
                ? "bg-emerald-500/15 text-emerald-200"
                : "bg-emerald-100 text-emerald-700"
              : inverted
                ? "bg-amber-500/15 text-amber-200"
                : "bg-amber-100 text-amber-700"
          )}
        >
          {verificationLabel}
        </span>
      </div>

      <p
        className={cn(
          "mt-3 text-xs",
          inverted ? "text-white/65" : "text-slate-500"
        )}
      >
        {phone}
      </p>
    </div>
  );
}
