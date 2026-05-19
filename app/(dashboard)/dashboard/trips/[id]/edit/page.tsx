"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import { ChevronRight, Upload } from "lucide-react";
import { tripsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditTripPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [heroImage, setHeroImage] = useState<File | null>(null);
  const [heroPreview, setHeroPreview] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [fromCountry, setFromCountry] = useState("");
  const [toCountry, setToCountry] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [departureTime, setDepartureTime] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["trip", id],
    queryFn: () => tripsApi.getById(id),
  });

  useEffect(() => {
    const trip = data?.data?.data?.trip;
    if (trip) {
      setName(trip.name || "");
      setFromCountry(trip.fromCountry || "");
      setToCountry(trip.toCountry || "");
      setStartDate(trip.startDate ? trip.startDate.split("T")[0] : "");
      setEndDate(trip.endDate ? trip.endDate.split("T")[0] : "");
      setDepartureDate(trip.departureDate ? trip.departureDate.split("T")[0] : "");
      setDepartureTime(trip.departureTime || "");
      if (trip.heroImage?.url) setHeroPreview(trip.heroImage.url);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (fd: FormData) => tripsApi.update(id, fd),
    onSuccess: () => {
      toast.success("Trip updated successfully");
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      queryClient.invalidateQueries({ queryKey: ["trip", id] });
      router.push("/dashboard/trips");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSubmit = () => {
    const fd = new FormData();
    fd.append("name", name);
    fd.append("fromCountry", fromCountry);
    fd.append("toCountry", toCountry);
    fd.append("startDate", startDate);
    fd.append("endDate", endDate);
    fd.append("departureDate", departureDate);
    fd.append("departureTime", departureTime);
    if (heroImage) fd.append("heroImage", heroImage);
    mutation.mutate(fd);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Link href="/dashboard/trips" className="hover:text-[#D4A646]">Trips</Link>
            <ChevronRight size={14} />
            <span className="text-[#D4A646] font-medium">Edit Trip</span>
          </div>
        </div>
        <Button
          onClick={handleSubmit}
          disabled={mutation.isPending}
          className="bg-[#313847] hover:bg-[#3f4d60] text-white"
        >
          {mutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 space-y-5">
        <h2 className="text-lg font-semibold">Trips Information</h2>

        <div>
          <Label>Upload Hero Image</Label>
          <div
            onClick={() => fileRef.current?.click()}
            className="mt-2 border-2 border-dashed border-gray-200 rounded-xl h-32 flex flex-col items-center justify-center cursor-pointer hover:border-[#313847] transition-colors overflow-hidden"
          >
            {heroPreview ? (
              <img src={heroPreview} alt="Hero" className="w-full h-full object-cover" />
            ) : (
              <>
                <Upload className="text-[#D4A646] mb-1" size={24} />
                <p className="text-sm text-gray-500">Upload Photo</p>
                <p className="text-xs text-gray-400">png, jpeg, jpg</p>
              </>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) { setHeroImage(f); setHeroPreview(URL.createObjectURL(f)); }
            }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Trips Name*</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>From Country*</Label>
            <Input value={fromCountry} onChange={(e) => setFromCountry(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>To County*</Label>
            <Input value={toCountry} onChange={(e) => setToCountry(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label>Trips Start date*</Label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Trips End Date*</Label>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Departure Date*</Label>
            <Input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Departure Time</Label>
            <Input type="time" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
}
