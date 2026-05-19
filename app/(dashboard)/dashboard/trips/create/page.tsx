"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import { ChevronRight, Upload, Plus, Trash2 } from "lucide-react";
import { tripsApi, travelersApi, suppliersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TimeSlot {
  activityTime: string;
  activityTitle: string;
  supplier: string;
  description: string;
}

interface Day {
  dayNumber: number;
  date: string;
  timeSlots: TimeSlot[];
}

interface UsefulApp {
  appName: string;
  iosLink: string;
  androidLink: string;
  websiteLink: string;
}

interface UsefulAppCategory {
  categoryName: string;
  apps: UsefulApp[];
}

const APP_CATEGORIES = [
  "Currency Exchange",
  "Cost of Living",
  "Restaurant Guides",
  "Travel Essentials",
  "Language Translation",
  "Travel Insurance",
];

export default function CreateTripPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [heroImage, setHeroImage] = useState<File | null>(null);
  const [heroPreview, setHeroPreview] = useState<string | null>(null);

  // Basic info
  const [name, setName] = useState("");
  const [fromCountry, setFromCountry] = useState("");
  const [toCountry, setToCountry] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [selectedTravelers, setSelectedTravelers] = useState<string[]>([]);

  // Itinerary days
  const [days, setDays] = useState<Day[]>([]);

  // Useful apps
  const [usefulApps, setUsefulApps] = useState<UsefulAppCategory[]>([]);
  const [addingApp, setAddingApp] = useState<{ categoryIdx: number; app: UsefulApp } | null>(null);

  const { data: travelersData } = useQuery({
    queryKey: ["travelers-all"],
    queryFn: () => travelersApi.getAll({ limit: 100 }),
  });
  const { data: suppliersData } = useQuery({
    queryKey: ["suppliers-all"],
    queryFn: () => suppliersApi.getAll({ limit: 100 }),
  });

  const travelers = travelersData?.data?.data?.items || [];
  const suppliers = suppliersData?.data?.data?.items || [];

  // Build days from date range
  const buildDays = (start: string, end: string) => {
    if (!start || !end) return;
    const days: Day[] = [];
    const current = new Date(start);
    const endD = new Date(end);
    let dayNumber = 1;
    while (current <= endD) {
      days.push({
        dayNumber,
        date: current.toISOString().split("T")[0],
        timeSlots: [],
      });
      current.setDate(current.getDate() + 1);
      dayNumber++;
    }
    setDays(days);
  };

  const handleHeroImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setHeroImage(file);
      setHeroPreview(URL.createObjectURL(file));
    }
  };

  const addTimeSlot = (dayIdx: number) => {
    const updated = [...days];
    updated[dayIdx].timeSlots.push({
      activityTime: "10:30 Am",
      activityTitle: "",
      supplier: "",
      description: "",
    });
    setDays(updated);
  };

  const removeTimeSlot = (dayIdx: number, slotIdx: number) => {
    const updated = [...days];
    updated[dayIdx].timeSlots.splice(slotIdx, 1);
    setDays(updated);
  };

  const updateTimeSlot = (dayIdx: number, slotIdx: number, field: keyof TimeSlot, value: string) => {
    const updated = [...days];
    updated[dayIdx].timeSlots[slotIdx][field] = value;
    setDays(updated);
  };

  const addUsefulAppCategory = () => {
    setUsefulApps([...usefulApps, { categoryName: "", apps: [] }]);
  };

  const mutation = useMutation({
    mutationFn: (formData: FormData) => tripsApi.create(formData),
    onSuccess: () => {
      toast.success("Trip created successfully");
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      router.push("/dashboard/trips");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSubmit = () => {
    if (!name || !fromCountry || !toCountry || !startDate || !endDate || !departureDate || !departureTime) {
      toast.error("Please fill all required fields");
      return;
    }
    const fd = new FormData();
    fd.append("name", name);
    fd.append("fromCountry", fromCountry);
    fd.append("toCountry", toCountry);
    fd.append("startDate", startDate);
    fd.append("endDate", endDate);
    fd.append("departureDate", departureDate);
    fd.append("departureTime", departureTime);
    if (heroImage) fd.append("heroImage", heroImage);
    if (selectedTravelers.length) fd.append("travelers", JSON.stringify(selectedTravelers));
    if (usefulApps.length) fd.append("usefulApps", JSON.stringify(usefulApps));
    mutation.mutate(fd);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Link href="/dashboard/trips" className="hover:text-[#D4A646]">Trips</Link>
            <ChevronRight size={14} />
            <span className="text-[#D4A646] font-medium">Create Trips</span>
          </div>
          <p className="text-gray-500 text-sm">Create and manage travel itineraries</p>
        </div>
        <Button
          onClick={handleSubmit}
          disabled={mutation.isPending}
          className="bg-[#313847] hover:bg-[#3f4d60] text-white gap-2"
        >
          {mutation.isPending ? "Creating..." : "Create Trip"}
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <Tabs defaultValue="itinerary">
          <TabsList className="border-b w-full justify-start rounded-none bg-transparent h-auto p-0 gap-0">
            {["itinerary", "destination-guides", "useful-app"].map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#313847] data-[state=active]:bg-[#313847] data-[state=active]:text-white px-5 py-3 capitalize text-sm"
              >
                {tab === "itinerary" ? "Itinerary" : tab === "destination-guides" ? "Destination guides" : "Useful App"}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Itinerary Tab */}
          <TabsContent value="itinerary" className="p-6 space-y-6">
            <h2 className="text-lg font-semibold">Trips Information</h2>

            {/* Hero image */}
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
              <input ref={fileRef} type="file" accept="image/*" onChange={handleHeroImage} className="hidden" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>Trips Name*</Label>
                <Input placeholder="Echo Valley Tours" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>From Country*</Label>
                <Input placeholder="Portugal" value={fromCountry} onChange={(e) => setFromCountry(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>To County*</Label>
                <Input placeholder="France" value={toCountry} onChange={(e) => setToCountry(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label>Trips Start date*</Label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    buildDays(e.target.value, endDate);
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Trips End Date*</Label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    buildDays(startDate, e.target.value);
                  }}
                />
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

            {/* Travelers multiselect */}
            <div className="space-y-1.5">
              <Label>Add Travelers</Label>
              <Select onValueChange={(v: string | null) => {
                if (v && !selectedTravelers.includes(v)) setSelectedTravelers([...selectedTravelers, v]);
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select traveler" />
                </SelectTrigger>
                <SelectContent>
                  {travelers.map((t: Record<string, unknown>) => (
                    <SelectItem key={t._id as string} value={t._id as string}>
                      {t.name as string}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex flex-wrap gap-2 mt-1">
                {selectedTravelers.map((id) => {
                  const t = travelers.find((x: Record<string, unknown>) => x._id === id) as Record<string, unknown> | undefined;
                  return (
                    <span key={id} className="flex items-center gap-1 bg-[#313847] text-white text-xs px-2 py-1 rounded-full">
                      {t?.name as string}
                      <button onClick={() => setSelectedTravelers(selectedTravelers.filter((x) => x !== id))}>×</button>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Day-by-Day */}
            {days.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Day-by-Day Accordion</h2>
                {days.map((day, dayIdx) => (
                  <div key={dayIdx} className="border rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Day {day.dayNumber}</p>
                        <p className="text-sm text-gray-400">
                          {new Date(day.date + "T00:00:00").toLocaleDateString("en-US", {
                            weekday: "long", year: "numeric", month: "long", day: "numeric",
                          })}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="bg-[#313847] text-white hover:bg-[#3f4d60] gap-1"
                        onClick={() => addTimeSlot(dayIdx)}
                      >
                        <Plus size={14} /> Add Time Slot
                      </Button>
                    </div>

                    {day.timeSlots.length === 0 && (
                      <p className="text-gray-400 text-sm text-center py-4">
                        No time slots yet. Click &quot;Add Time Slot&quot; to get started.
                      </p>
                    )}

                    {day.timeSlots.map((slot, slotIdx) => (
                      <div key={slotIdx} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-gray-50 rounded-lg relative">
                        <button
                          onClick={() => removeTimeSlot(dayIdx, slotIdx)}
                          className="absolute top-2 right-2 text-red-400 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                        <div className="space-y-1">
                          <Label className="text-xs">Activity Time</Label>
                          <Input
                            type="time"
                            value={slot.activityTime}
                            onChange={(e) => updateTimeSlot(dayIdx, slotIdx, "activityTime", e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Activity Title</Label>
                          <Input
                            placeholder="Hotel Transfer"
                            value={slot.activityTitle}
                            onChange={(e) => updateTimeSlot(dayIdx, slotIdx, "activityTitle", e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Select Supplier</Label>
                          <Select
                            value={slot.supplier}
                            onValueChange={(v) => updateTimeSlot(dayIdx, slotIdx, "supplier", v ?? "")}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select supplier" />
                            </SelectTrigger>
                            <SelectContent>
                              {suppliers.map((s: Record<string, unknown>) => (
                                <SelectItem key={s._id as string} value={s._id as string}>
                                  {s.name as string}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="sm:col-span-3 space-y-1">
                          <Label className="text-xs">Description</Label>
                          <textarea
                            className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#313847] min-h-[60px]"
                            placeholder="Description..."
                            value={slot.description}
                            onChange={(e) => updateTimeSlot(dayIdx, slotIdx, "description", e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Destination Guides Tab */}
          <TabsContent value="destination-guides" className="p-6">
            <p className="text-gray-500 text-sm">Destination guides content will be available after creating the trip.</p>
          </TabsContent>

          {/* Useful App Tab */}
          <TabsContent value="useful-app" className="p-6 space-y-4">
            {usefulApps.map((cat, catIdx) => (
              <div key={catIdx} className="border rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50">
                  <div className="flex items-center gap-2">
                    <Select
                      value={cat.categoryName}
                      onValueChange={(v) => {
                        const updated = [...usefulApps];
                        updated[catIdx].categoryName = v ?? "";
                        setUsefulApps(updated);
                      }}
                    >
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {APP_CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <span className="text-sm text-gray-500">{cat.apps.length}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setAddingApp({ categoryIdx: catIdx, app: { appName: "", iosLink: "", androidLink: "", websiteLink: "" } })}
                    className="gap-1"
                  >
                    <Plus size={14} /> Add New app
                  </Button>
                </div>
                {cat.apps.map((app, appIdx) => (
                  <div key={appIdx} className="flex items-center justify-between px-4 py-2 border-t text-sm">
                    <span>{app.appName}</span>
                    <button
                      onClick={() => {
                        const updated = [...usefulApps];
                        updated[catIdx].apps.splice(appIdx, 1);
                        setUsefulApps(updated);
                      }}
                      className="text-red-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ))}

            {/* Add app inline form */}
            {addingApp && (
              <div className="border rounded-xl p-4 space-y-3 bg-gray-50">
                <h3 className="font-medium text-sm">App Name*</h3>
                <Input
                  placeholder="App name"
                  value={addingApp.app.appName}
                  onChange={(e) => setAddingApp({ ...addingApp, app: { ...addingApp.app, appName: e.target.value } })}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">iOS Link</Label>
                    <Input placeholder="https://www.apple.com/app-store/" value={addingApp.app.iosLink}
                      onChange={(e) => setAddingApp({ ...addingApp, app: { ...addingApp.app, iosLink: e.target.value } })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Android Link</Label>
                    <Input placeholder="https://play.google.com/store/..." value={addingApp.app.androidLink}
                      onChange={(e) => setAddingApp({ ...addingApp, app: { ...addingApp.app, androidLink: e.target.value } })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Website Link</Label>
                    <Input placeholder="https://play.google.com/..." value={addingApp.app.websiteLink}
                      onChange={(e) => setAddingApp({ ...addingApp, app: { ...addingApp.app, websiteLink: e.target.value } })} />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setAddingApp(null)}>Cancel</Button>
                  <Button
                    size="sm"
                    className="bg-[#313847] text-white hover:bg-[#3f4d60] gap-1"
                    onClick={() => {
                      const updated = [...usefulApps];
                      updated[addingApp.categoryIdx].apps.push(addingApp.app);
                      setUsefulApps(updated);
                      setAddingApp(null);
                    }}
                  >
                    <Plus size={14} /> Save App
                  </Button>
                </div>
              </div>
            )}

            <Button
              variant="outline"
              className="gap-1"
              onClick={addUsefulAppCategory}
            >
              <Plus size={14} /> Add Category
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
