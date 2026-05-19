"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import { ChevronRight, Upload } from "lucide-react";
import { suppliersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIES = ["Tour Operator", "Hotel", "Restaurant", "Transport", "Guide", "Other"];

export default function CreateSupplierPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");

  const mutation = useMutation({
    mutationFn: (fd: FormData) => suppliersApi.create(fd),
    onSuccess: () => {
      toast.success("Supplier created successfully");
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      router.push("/dashboard/suppliers");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSubmit = () => {
    if (!name || !email || !country || !category) {
      toast.error("Please fill all required fields");
      return;
    }
    const fd = new FormData();
    fd.append("name", name);
    fd.append("email", email);
    fd.append("phone", phone);
    fd.append("country", country);
    fd.append("category", category);
    if (logo) fd.append("logo", logo);
    mutation.mutate(fd);
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <Link href="/dashboard/suppliers" className="hover:text-[#D4A646]">Trips</Link>
          <ChevronRight size={14} />
          <span className="text-[#D4A646] font-medium">Add new Suppliers</span>
        </div>
        <p className="text-gray-500 text-sm">Create and manage travel itineraries</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
        <h2 className="text-lg font-semibold">Supplier Information</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Suppliers Name*</Label>
            <Input placeholder="Bessie Cooper" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Suppliers Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v ?? "")}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input type="email" placeholder="Suppliers@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Phone Number</Label>
            <Input placeholder="+12334566" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Supplier Website</Label>
            <Input placeholder="https://www.supplier.com" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
        </div>

        {/* Logo upload */}
        <div className="space-y-1.5">
          <Label>or Supplier logo Link</Label>
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-200 rounded-xl h-24 flex flex-col items-center justify-center cursor-pointer hover:border-[#313847] transition-colors overflow-hidden"
          >
            {logoPreview ? (
              <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <>
                <Upload className="text-[#D4A646]" size={20} />
                <p className="text-xs text-gray-400 mt-1">Click to upload logo</p>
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
              if (f) { setLogo(f); setLogoPreview(URL.createObjectURL(f)); }
            }}
          />
        </div>

        <h2 className="text-lg font-semibold">Address</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Street</Label>
            <Input placeholder="Street" value={street} onChange={(e) => setStreet(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>City</Label>
            <Input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Country*</Label>
            <Input placeholder="Country" value={country} onChange={(e) => setCountry(e.target.value)} />
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={mutation.isPending}
            className="bg-[#313847] hover:bg-[#3f4d60] text-white"
          >
            {mutation.isPending ? "Adding..." : "Add Supplier"}
          </Button>
        </div>
      </div>
    </div>
  );
}
