"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import { ChevronRight, Upload } from "lucide-react";
import { suppliersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CATEGORIES = ["Tour Operator", "Hotel", "Restaurant", "Transport", "Guide", "Other"];

export default function EditSupplierPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [category, setCategory] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["supplier", id],
    queryFn: () => suppliersApi.getById(id),
  });

  useEffect(() => {
    const s = data?.data?.data?.supplier;
    if (s) {
      setName(s.name || "");
      setEmail(s.email || "");
      setPhone(s.phone || "");
      setCountry(s.country || "");
      setCategory(s.category || "");
      if (s.logo?.url) setLogoPreview(s.logo.url);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (fd: FormData) => suppliersApi.update(id, fd),
    onSuccess: () => {
      toast.success("Supplier updated");
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      router.push("/dashboard/suppliers");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSubmit = () => {
    const fd = new FormData();
    fd.append("name", name);
    fd.append("email", email);
    fd.append("phone", phone);
    fd.append("country", country);
    fd.append("category", category);
    if (logo) fd.append("logo", logo);
    mutation.mutate(fd);
  };

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full rounded-xl" /></div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <Link href="/dashboard/suppliers" className="hover:text-[#D4A646]">Suppliers</Link>
          <ChevronRight size={14} />
          <span className="text-[#D4A646] font-medium">Edit Supplier</span>
        </div>
        <Button onClick={handleSubmit} disabled={mutation.isPending} className="bg-[#313847] hover:bg-[#3f4d60] text-white">
          {mutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-5">
        <h2 className="text-lg font-semibold">Supplier Information</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Suppliers Name*</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v ?? "")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Phone Number</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Country*</Label>
            <Input value={country} onChange={(e) => setCountry(e.target.value)} />
          </div>
        </div>

        <div>
          <Label>Logo</Label>
          <div
            onClick={() => fileRef.current?.click()}
            className="mt-2 border-2 border-dashed border-gray-200 rounded-xl h-24 flex flex-col items-center justify-center cursor-pointer hover:border-[#313847] transition-colors overflow-hidden"
          >
            {logoPreview ? (
              <img src={logoPreview} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <><Upload className="text-[#D4A646]" size={20} /><p className="text-xs text-gray-400 mt-1">Click to upload</p></>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) { setLogo(f); setLogoPreview(URL.createObjectURL(f)); }
            }}
          />
        </div>
      </div>
    </div>
  );
}
