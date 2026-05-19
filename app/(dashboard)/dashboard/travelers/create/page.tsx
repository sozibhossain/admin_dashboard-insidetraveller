"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import { ChevronRight, Upload, Eye, EyeOff } from "lucide-react";
import { travelersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CreateTravelerPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const mutation = useMutation({
    mutationFn: (fd: FormData) => travelersApi.create(fd),
    onSuccess: () => {
      toast.success("Traveler created successfully");
      queryClient.invalidateQueries({ queryKey: ["travelers"] });
      router.push("/dashboard/travelers");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSubmit = () => {
    if (!name || !email || !cpf || !dateOfBirth || !password) {
      toast.error("Please fill all required fields");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    const fd = new FormData();
    fd.append("name", name);
    fd.append("email", email);
    fd.append("cpf", cpf);
    fd.append("dateOfBirth", dateOfBirth);
    fd.append("passportNumber", passportNumber);
    fd.append("phone", phone);
    fd.append("password", password);
    if (photo) fd.append("photo", photo);
    mutation.mutate(fd);
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <Link href="/dashboard/travelers" className="hover:text-[#D4A646]">Travelers</Link>
          <ChevronRight size={14} />
          <span className="text-[#D4A646] font-medium">Add New Travelers</span>
        </div>
        <p className="text-gray-500 text-sm">Create and manage travel itineraries</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
        <h2 className="text-lg font-semibold">Travelers Information</h2>

        {/* Photo upload */}
        <div>
          <Label>Traveler Photo</Label>
          <div
            onClick={() => fileRef.current?.click()}
            className="mt-2 border-2 border-dashed border-gray-200 rounded-xl h-36 flex flex-col items-center justify-center cursor-pointer hover:border-[#313847] transition-colors overflow-hidden"
          >
            {photoPreview ? (
              <img src={photoPreview} alt="Photo" className="w-full h-full object-cover" />
            ) : (
              <>
                <Upload className="text-[#D4A646] mb-1" size={24} />
                <p className="text-sm text-gray-500">Upload Photo</p>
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
              const f = e.target.files?.[0];
              if (f) { setPhoto(f); setPhotoPreview(URL.createObjectURL(f)); }
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Traveler Name*</Label>
            <Input placeholder="Bessie Cooper" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Traveler Passport Number</Label>
            <Input placeholder="AB1234567" value={passportNumber} onChange={(e) => setPassportNumber(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Traveler Gmail*</Label>
            <Input type="email" placeholder="e.g: Travelar@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Traveler Phone Number</Label>
            <Input placeholder="+01 0123456789" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>CPF*</Label>
            <Input placeholder="405.555.000-0128" value={cpf} onChange={(e) => setCpf(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Date of Birth*</Label>
            <Input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Password</Label>
            <div className="relative">
              <Input
                type={showPass ? "text" : "password"}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPass ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Confirm Password</Label>
            <div className="relative">
              <Input
                type={showConfirm ? "text" : "password"}
                placeholder="••••••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pr-10"
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showConfirm ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={mutation.isPending}
            className="bg-[#313847] hover:bg-[#3f4d60] text-white"
          >
            {mutation.isPending ? "Adding..." : "Add Traveler"}
          </Button>
        </div>
      </div>
    </div>
  );
}
