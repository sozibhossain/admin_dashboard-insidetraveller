"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import { ChevronRight, Upload, Eye, EyeOff } from "lucide-react";
import { travelersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditTravelerPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [passportNumber, setPassportNumber] = useState("");
  const [showNew, setShowNew] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["traveler", id],
    queryFn: () => travelersApi.getById(id),
  });

  useEffect(() => {
    const t = data?.data?.data?.traveler;
    if (t) {
      setName(t.name || "");
      setEmail(t.email || "");
      setPhone(t.phone || "");
      setPassportNumber(t.passportNumber || "");
      if (t.photo?.url) setPhotoPreview(t.photo.url);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (fd: FormData) => travelersApi.update(id, fd),
    onSuccess: () => {
      toast.success("Traveler updated");
      queryClient.invalidateQueries({ queryKey: ["travelers"] });
      router.push("/dashboard/travelers");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSubmit = () => {
    const fd = new FormData();
    fd.append("name", name);
    fd.append("email", email);
    fd.append("phone", phone);
    fd.append("passportNumber", passportNumber);
    if (photo) fd.append("photo", photo);
    mutation.mutate(fd);
  };

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full rounded-xl" /></div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <Link href="/dashboard/travelers" className="hover:text-[#D4A646]">Travelers</Link>
          <ChevronRight size={14} />
          <span className="text-[#D4A646] font-medium">Edit Traveler</span>
        </div>
        <Button onClick={handleSubmit} disabled={mutation.isPending} className="bg-[#313847] hover:bg-[#3f4d60] text-white">
          {mutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-5">
        <div>
          <Label>Traveler Photo</Label>
          <div
            onClick={() => fileRef.current?.click()}
            className="mt-2 border-2 border-dashed border-gray-200 rounded-xl h-32 flex flex-col items-center justify-center cursor-pointer hover:border-[#313847] transition-colors overflow-hidden"
          >
            {photoPreview ? (
              <img src={photoPreview} alt="Photo" className="w-full h-full object-cover" />
            ) : (
              <><Upload className="text-[#D4A646] mb-1" size={24} /><p className="text-sm text-gray-500">Upload Photo</p></>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) { setPhoto(f); setPhotoPreview(URL.createObjectURL(f)); }
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Traveler Name*</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Passport Number</Label>
            <Input value={passportNumber} onChange={(e) => setPassportNumber(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Email*</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Phone Number</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
}
