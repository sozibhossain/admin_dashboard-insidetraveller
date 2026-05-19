"use client";

import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload, Eye, EyeOff } from "lucide-react";
import { useSession } from "next-auth/react";
import { authApi } from "@/lib/api";
import { BRAND } from "@/lib/branding";
import { UserProfileSummary } from "@/components/dashboard/user-profile-summary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SettingsPage() {
  const { data: session } = useSession();
  const fileRef = useRef<HTMLInputElement>(null);

  const [profileDraft, setProfileDraft] = useState<{
    agencyName?: string;
    contactEmail?: string;
    phoneNumber?: string;
  }>({});
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(BRAND.logoSrc);
  const [primaryColor, setPrimaryColor] = useState("#313847");
  const [secondaryColor, setSecondaryColor] = useState("#D4A646");
  const [accentColor, setAccentColor] = useState("#111111");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const agencyName = profileDraft.agencyName ?? session?.user?.name ?? "";
  const contactEmail = profileDraft.contactEmail ?? session?.user?.email ?? "";
  const phoneNumber = profileDraft.phoneNumber ?? session?.user?.phoneNumber ?? "";

  const changePwMutation = useMutation({
    mutationFn: () =>
      authApi.changePassword({ currentPassword, newPassword, confirmPassword }),
    onSuccess: () => {
      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSaveProfile = () => {
    if (logo) {
      toast.success("Profile saved successfully");
      return;
    }

    toast.success("Profile saved successfully");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[#D4A646]">
            Agency Settings
          </h1>
          <p className="text-sm text-gray-500">
            Configure your agency profile and branding
          </p>
        </div>
        <UserProfileSummary className="w-full max-w-sm" />
      </div>

      <div className="rounded-xl bg-white shadow-sm">
        <Tabs defaultValue="agency-profile">
          <TabsList className="h-auto w-full justify-start gap-0 rounded-none border-b bg-transparent p-0">
            {[
              { value: "agency-profile", label: "Agency Profile" },
              { value: "change-password", label: "Change Password" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="rounded-none border-b-2 border-transparent px-5 py-3 text-sm data-[state=active]:border-[#313847] data-[state=active]:bg-[#313847] data-[state=active]:text-white"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="agency-profile" className="space-y-6 p-6">
            <h2 className="text-lg font-semibold">Agency Information</h2>

            <div className="space-y-1.5">
              <Label>Agency Name*</Label>
              <Input
                placeholder="Bessie Cooper"
                value={agencyName}
                onChange={(e) =>
                  setProfileDraft((current) => ({
                    ...current,
                    agencyName: e.target.value,
                  }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Contact Email</Label>
                <Input
                  type="email"
                  placeholder="Agency@gmail.com"
                  value={contactEmail}
                  onChange={(e) =>
                    setProfileDraft((current) => ({
                      ...current,
                      contactEmail: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Phone Number</Label>
                <Input
                  placeholder="+12334566"
                  value={phoneNumber}
                  onChange={(e) =>
                    setProfileDraft((current) => ({
                      ...current,
                      phoneNumber: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Agency Logo</Label>
              <div
                onClick={() => fileRef.current?.click()}
                className="flex h-32 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-200 transition-colors hover:border-[#313847]"
              >
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo"
                    className="h-full w-full bg-[#1e2535] object-contain p-4"
                  />
                ) : (
                  <>
                    <Upload className="mb-1 text-[#D4A646]" size={24} />
                    <p className="text-sm text-gray-500">Upload Logo</p>
                    <p className="text-xs text-gray-400">png, jpeg, jpg</p>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (!file) return;

                  setLogo(file);
                  setLogoPreview(URL.createObjectURL(file));
                }}
              />
            </div>

            <div>
              <h3 className="mb-3 font-semibold">Brand Color</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Primary Color",
                    color: primaryColor,
                    setter: setPrimaryColor,
                  },
                  {
                    label: "Secondary Color",
                    color: secondaryColor,
                    setter: setSecondaryColor,
                  },
                  {
                    label: "Accent Color",
                    color: accentColor,
                    setter: setAccentColor,
                  },
                ].map(({ label, color, setter }) => (
                  <div key={label} className="space-y-1.5">
                    <Label className="text-xs text-gray-500">{label}</Label>
                    <div className="flex items-center gap-2 rounded-lg border px-3 py-2">
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => setter(e.target.value)}
                        className="h-8 w-8 cursor-pointer rounded border-0 p-0"
                      />
                      <span className="font-mono text-sm text-gray-600">
                        {color}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                className="gap-2 border-[#D4A646] text-[#D4A646] hover:bg-[#D4A646]/10"
              >
                Show Preview
              </Button>
              <Button
                onClick={handleSaveProfile}
                className="gap-2 bg-[#313847] text-white hover:bg-[#3f4d60]"
              >
                Save Changes
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="change-password" className="space-y-5 p-6">
            <h2 className="text-lg font-semibold">Change Password</h2>

            <div className="max-w-lg space-y-4">
              <div className="space-y-1.5">
                <Label>Current Password</Label>
                <div className="relative">
                  <Input
                    type={showCurrent ? "text" : "password"}
                    placeholder="********"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400"
                  >
                    {showCurrent ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>New Password</Label>
                <div className="relative">
                  <Input
                    type={showNew ? "text" : "password"}
                    placeholder="********"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400"
                  >
                    {showNew ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Confirm Password</Label>
                <div className="relative">
                  <Input
                    type={showConfirm ? "text" : "password"}
                    placeholder="********"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400"
                  >
                    {showConfirm ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={() => {
                  if (!currentPassword || !newPassword || !confirmPassword) {
                    toast.error("Please fill all fields");
                    return;
                  }

                  if (newPassword !== confirmPassword) {
                    toast.error("Passwords do not match");
                    return;
                  }

                  changePwMutation.mutate();
                }}
                disabled={changePwMutation.isPending}
                className="bg-[#313847] text-white hover:bg-[#3f4d60]"
              >
                {changePwMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
