"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Link from "next/link";
import {
  ChevronRight,
  Upload,
  Plus,
  Trash2,
  Pencil,
  ChevronDown,
  Save,
  ArrowRightLeft,
  Calculator,
  Utensils,
  Briefcase,
  Languages,
  Shield,
} from "lucide-react";
import { tripsApi, travelersApi, suppliersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RichTextEditor } from "@/components/shared/rich-text-editor";
import { COUNTRIES, findCountry } from "@/lib/countries";
import { cn } from "@/lib/utils";

interface TimeSlotAttachment {
  public_id?: string;
  url: string;
  filename: string;
}

interface TimeSlot {
  _id?: string;
  activityTime: string;
  activityTitle: string;
  supplier: string;
  description: string;
  attachments: TimeSlotAttachment[];
}

interface Day {
  dayNumber: number;
  date: string;
  timeSlots: TimeSlot[];
}

interface CityCuriosity {
  cityName: string;
  description: string;
}

interface CountryGuide {
  quickFacts: { currency: string; language: string; religion: string; government: string };
  historyAndCulture: string;
  cityCuriosities: CityCuriosity[];
}

interface DestinationGuides {
  fromCountry: CountryGuide;
  toCountry: CountryGuide;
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
  { name: "Currency Exchange", icon: ArrowRightLeft, color: "text-amber-500 bg-amber-50" },
  { name: "Cost of Living", icon: Calculator, color: "text-blue-500 bg-blue-50" },
  { name: "Restaurant Guides", icon: Utensils, color: "text-rose-500 bg-rose-50" },
  { name: "Travel Essentials", icon: Briefcase, color: "text-green-500 bg-green-50" },
  { name: "Language Translation", icon: Languages, color: "text-purple-500 bg-purple-50" },
  { name: "Travel Insurance", icon: Shield, color: "text-amber-600 bg-amber-50" },
];

const emptyGuide = (): CountryGuide => ({
  quickFacts: { currency: "", language: "", religion: "", government: "" },
  historyAndCulture: "",
  cityCuriosities: [],
});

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
  const [selectedTravelers, setSelectedTravelers] = useState<string[]>([]);
  const [days, setDays] = useState<Day[]>([]);
  const [destinationGuides, setDestinationGuides] = useState<DestinationGuides>({
    fromCountry: emptyGuide(),
    toCountry: emptyGuide(),
  });
  const [activeGuideCountry, setActiveGuideCountry] = useState<"fromCountry" | "toCountry">("fromCountry");
  const [usefulApps, setUsefulApps] = useState<UsefulAppCategory[]>(
    APP_CATEGORIES.map((c) => ({ categoryName: c.name, apps: [] }))
  );
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [editingApp, setEditingApp] = useState<{
    categoryName: string;
    appIdx: number | null;
    app: UsefulApp;
  } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["trip", id],
    queryFn: () => tripsApi.getById(id),
  });
  const { data: travelersData } = useQuery({
    queryKey: ["travelers-all"],
    queryFn: () => travelersApi.getAll({ limit: 100 }),
  });
  const { data: suppliersData } = useQuery({
    queryKey: ["suppliers-all"],
    queryFn: () => suppliersApi.getAll({ limit: 100 }),
  });

  const travelers: Record<string, unknown>[] = travelersData?.data?.data?.items || [];
  const suppliers: Record<string, unknown>[] = suppliersData?.data?.data?.items || [];

  // Initialise editable form state from server data. setState-in-effect is intentional here:
  // it bridges async server data into local edit state, which is the recognised exception for syncing
  // external data into form state.
  useEffect(() => {
    const trip = data?.data?.data?.trip;
    if (!trip) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    setName(trip.name || "");
    setFromCountry(trip.fromCountry || "");
    setToCountry(trip.toCountry || "");
    setStartDate(trip.startDate ? trip.startDate.split("T")[0] : "");
    setEndDate(trip.endDate ? trip.endDate.split("T")[0] : "");
    setDepartureDate(trip.departureDate ? trip.departureDate.split("T")[0] : "");
    setDepartureTime(trip.departureTime || "");
    if (trip.heroImage?.url) setHeroPreview(trip.heroImage.url);
    setSelectedTravelers(
      (trip.travelers as Record<string, unknown>[] | undefined)?.map((t) => t._id as string) ?? []
    );
    setDays(
      ((trip.itinerary as Record<string, unknown>[]) ?? []).map((d) => ({
        dayNumber: d.dayNumber as number,
        date: (d.date as string).split("T")[0],
        timeSlots: ((d.timeSlots as Record<string, unknown>[]) ?? []).map((s) => ({
          _id: s._id as string | undefined,
          activityTime: (s.activityTime as string) ?? "",
          activityTitle: (s.activityTitle as string) ?? "",
          supplier:
            typeof s.supplier === "string"
              ? (s.supplier as string)
              : ((s.supplier as { _id?: string } | null)?._id ?? ""),
          description: (s.description as string) ?? "",
          attachments: (s.attachments as TimeSlotAttachment[]) ?? [],
        })),
      }))
    );
    if (trip.destinationGuides) {
      setDestinationGuides({
        fromCountry: { ...emptyGuide(), ...(trip.destinationGuides.fromCountry ?? {}) },
        toCountry: { ...emptyGuide(), ...(trip.destinationGuides.toCountry ?? {}) },
      });
    }
    if (Array.isArray(trip.usefulApps) && trip.usefulApps.length > 0) {
      setUsefulApps((prev) =>
        prev.map((c) => {
          const existing = (trip.usefulApps as UsefulAppCategory[]).find(
            (x) => x.categoryName === c.categoryName
          );
          return existing ? { ...c, apps: existing.apps } : c;
        })
      );
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [data]);

  const handleHeroImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setHeroImage(file);
      setHeroPreview(URL.createObjectURL(file));
    }
  };

  const addTimeSlot = (dayIdx: number) => {
    setDays((prev) => {
      const next = [...prev];
      next[dayIdx] = {
        ...next[dayIdx],
        timeSlots: [
          ...next[dayIdx].timeSlots,
          { activityTime: "10:30", activityTitle: "", supplier: "", description: "", attachments: [] },
        ],
      };
      return next;
    });
  };

  const removeTimeSlot = (dayIdx: number, slotIdx: number) => {
    setDays((prev) => {
      const next = [...prev];
      next[dayIdx] = {
        ...next[dayIdx],
        timeSlots: next[dayIdx].timeSlots.filter((_, i) => i !== slotIdx),
      };
      return next;
    });
  };

  const updateTimeSlot = (dayIdx: number, slotIdx: number, field: keyof TimeSlot, value: string) => {
    setDays((prev) => {
      const next = [...prev];
      const slots = [...next[dayIdx].timeSlots];
      slots[slotIdx] = { ...slots[slotIdx], [field]: value };
      next[dayIdx] = { ...next[dayIdx], timeSlots: slots };
      return next;
    });
  };

  const uploadSlotFile = async (dayIdx: number, slotIdx: number, file: File) => {
    const day = days[dayIdx];
    const slot = day.timeSlots[slotIdx];
    if (!slot._id) {
      toast.error("Save the trip first before adding attachments to a new slot");
      return;
    }
    const fd = new FormData();
    fd.append("attachments", file);
    try {
      await tripsApi.updateTimeSlot(id, day.dayNumber, slot._id, fd);
      toast.success("Attachment uploaded");
      queryClient.invalidateQueries({ queryKey: ["trip", id] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to upload";
      toast.error(msg);
    }
  };

  const addCity = () => {
    setDestinationGuides((prev) => ({
      ...prev,
      [activeGuideCountry]: {
        ...prev[activeGuideCountry],
        cityCuriosities: [...prev[activeGuideCountry].cityCuriosities, { cityName: "", description: "" }],
      },
    }));
  };
  const updateCity = (idx: number, field: keyof CityCuriosity, value: string) => {
    setDestinationGuides((prev) => {
      const cities = [...prev[activeGuideCountry].cityCuriosities];
      cities[idx] = { ...cities[idx], [field]: value };
      return {
        ...prev,
        [activeGuideCountry]: { ...prev[activeGuideCountry], cityCuriosities: cities },
      };
    });
  };
  const removeCity = (idx: number) => {
    setDestinationGuides((prev) => ({
      ...prev,
      [activeGuideCountry]: {
        ...prev[activeGuideCountry],
        cityCuriosities: prev[activeGuideCountry].cityCuriosities.filter((_, i) => i !== idx),
      },
    }));
  };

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
    fd.append("travelers", JSON.stringify(selectedTravelers));
    fd.append("destinationGuides", JSON.stringify(destinationGuides));
    fd.append("usefulApps", JSON.stringify(usefulApps.filter((c) => c.apps.length > 0)));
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

  const fromCountryData = findCountry(fromCountry);
  const toCountryData = findCountry(toCountry);
  const activeCountryName = activeGuideCountry === "fromCountry" ? fromCountry : toCountry;
  const guide = destinationGuides[activeGuideCountry];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1 text-sm">
            <Link href="/dashboard/trips" className="text-gray-700 font-medium hover:text-[#D4A646]">
              Trips
            </Link>
            <ChevronRight size={14} className="text-gray-400" />
            <span className="text-[#D4A646] font-medium">Edit Trip</span>
          </div>
          <p className="text-gray-500 text-sm">Create and manage travel itineraries</p>
        </div>
        <Button
          onClick={handleSubmit}
          disabled={mutation.isPending}
          className="bg-[#313847] hover:bg-[#3f4d60] text-white gap-2 h-10 px-4"
        >
          <Save size={16} />
          {mutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm">
        <Tabs defaultValue="itinerary">
          <TabsList variant="line" className="border-b w-full justify-start rounded-none bg-transparent p-0 gap-2 px-6 pt-4">
            {[
              { v: "itinerary", l: "Itinerary" },
              { v: "destination-guides", l: "Destination guides" },
              { v: "useful-app", l: "Useful App" },
            ].map((t) => (
              <TabsTrigger
                key={t.v}
                value={t.v}
                className="rounded-md px-5 py-2 data-active:bg-[#313847] data-active:text-white text-sm font-medium"
              >
                {t.l}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Itinerary */}
          <TabsContent value="itinerary" className="p-6 space-y-6">
            <h2 className="text-lg font-semibold">Trips Information</h2>

            <div>
              <Label className="text-sm font-medium">Upload Hero Image</Label>
              <div
                onClick={() => fileRef.current?.click()}
                className="mt-2 border-2 border-dashed border-gray-200 rounded-xl h-32 flex flex-col items-center justify-center cursor-pointer hover:border-[#313847] transition-colors overflow-hidden bg-gray-50/40"
              >
                {heroPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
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
                <Input className="h-10" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <CountrySelect label="From Country*" value={fromCountry} onChange={setFromCountry} />
              <CountrySelect label="To County*" value={toCountry} onChange={setToCountry} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <Label>Trips Start date*</Label>
                <Input className="h-10" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Trips End Date*</Label>
                <Input className="h-10" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Departure Date*</Label>
                <Input className="h-10" type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Departure Time</Label>
                <Input className="h-10" type="time" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Add Travelers</Label>
              <div className="border rounded-lg px-2 py-1.5 flex flex-wrap items-center gap-1.5 min-h-10 bg-white">
                {selectedTravelers.map((tid) => {
                  const t = travelers.find((x) => x._id === tid);
                  return (
                    <span key={tid} className="flex items-center gap-1 bg-[#313847] text-white text-xs px-2 py-1 rounded-md">
                      {(t?.name as string) ?? "Traveler"}
                      <button
                        type="button"
                        onClick={() => setSelectedTravelers(selectedTravelers.filter((x) => x !== tid))}
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
                <Select
                  onValueChange={(v: string | null) => {
                    if (v && !selectedTravelers.includes(v)) {
                      setSelectedTravelers([...selectedTravelers, v]);
                    }
                  }}
                >
                  <SelectTrigger className="border-none h-7 text-sm shadow-none px-1 flex-1 min-w-32">
                    <SelectValue placeholder="Select traveler" />
                  </SelectTrigger>
                  <SelectContent>
                    {travelers
                      .filter((t) => !selectedTravelers.includes(t._id as string))
                      .map((t) => (
                        <SelectItem key={t._id as string} value={t._id as string}>
                          {t.name as string}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {days.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Day-by-Day Accordion</h2>
                {days.map((day, dayIdx) => (
                  <div key={day.dayNumber} className="border rounded-xl bg-gray-50/50 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Day {day.dayNumber}</p>
                        <p className="text-sm text-gray-400">
                          {new Date(day.date + "T00:00:00").toLocaleDateString("en-US", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="bg-[#313847] text-white hover:bg-[#3f4d60] gap-1 h-9 px-3"
                        onClick={async () => {
                          // Add via API so we get an _id and can manage attachments
                          const fd = new FormData();
                          fd.append("activityTime", "10:30");
                          fd.append("activityTitle", "");
                          try {
                            await tripsApi.addTimeSlot(id, day.dayNumber, fd);
                            await queryClient.invalidateQueries({ queryKey: ["trip", id] });
                          } catch {
                            addTimeSlot(dayIdx);
                          }
                        }}
                      >
                        <Plus size={14} /> Add Time Slot
                      </Button>
                    </div>

                    {day.timeSlots.length === 0 ? (
                      <p className="text-gray-400 text-sm text-center py-4">
                        No time slots yet. Click &quot;Add Time Slot&quot; to get started.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {day.timeSlots.map((slot, slotIdx) => (
                          <div key={slotIdx} className="bg-white border rounded-xl p-4 space-y-3 relative">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="space-y-1">
                                <Label className="text-xs">Activity Time</Label>
                                <Input
                                  className="h-10"
                                  type="time"
                                  value={slot.activityTime}
                                  onChange={(e) => updateTimeSlot(dayIdx, slotIdx, "activityTime", e.target.value)}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Activity Title</Label>
                                <Input
                                  className="h-10"
                                  placeholder="Hotel Transfer"
                                  value={slot.activityTitle}
                                  onChange={(e) => updateTimeSlot(dayIdx, slotIdx, "activityTitle", e.target.value)}
                                />
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <Label className="text-xs">Select Supplier</Label>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (slot._id) {
                                        try {
                                          await tripsApi.deleteTimeSlot(id, day.dayNumber, slot._id);
                                          await queryClient.invalidateQueries({ queryKey: ["trip", id] });
                                          return;
                                        } catch {
                                          // fallthrough to local
                                        }
                                      }
                                      removeTimeSlot(dayIdx, slotIdx);
                                    }}
                                    className="text-red-500 hover:text-red-600"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                                <Select
                                  value={slot.supplier}
                                  onValueChange={(v) => updateTimeSlot(dayIdx, slotIdx, "supplier", v ?? "")}
                                >
                                  <SelectTrigger className="h-10 w-full">
                                    <SelectValue placeholder="Select supplier" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {suppliers.map((s) => (
                                      <SelectItem key={s._id as string} value={s._id as string}>
                                        {s.name as string}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <Label className="text-xs">Description</Label>
                              <RichTextEditor
                                value={slot.description}
                                onChange={(v) => updateTimeSlot(dayIdx, slotIdx, "description", v)}
                                placeholder="Lorem ipsum dolor sit amet consectetur. Non."
                                minHeight={90}
                              />
                            </div>

                            <SlotAttachmentList
                              attachments={slot.attachments}
                              hasId={!!slot._id}
                              onUpload={(file) => uploadSlotFile(dayIdx, slotIdx, file)}
                            />

                            <div className="flex justify-end pt-2">
                              <Button
                                size="sm"
                                type="button"
                                disabled={!slot._id}
                                onClick={async () => {
                                  if (!slot._id) return;
                                  const fd = new FormData();
                                  fd.append("activityTime", slot.activityTime);
                                  fd.append("activityTitle", slot.activityTitle);
                                  fd.append("description", slot.description);
                                  if (slot.supplier) fd.append("supplier", slot.supplier);
                                  try {
                                    await tripsApi.updateTimeSlot(id, day.dayNumber, slot._id, fd);
                                    toast.success("Slot saved");
                                    queryClient.invalidateQueries({ queryKey: ["trip", id] });
                                  } catch (err) {
                                    const msg = err instanceof Error ? err.message : "Failed to save";
                                    toast.error(msg);
                                  }
                                }}
                                variant="outline"
                                className="h-9 px-3 gap-1"
                              >
                                <Save size={14} /> Save Slot
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Destination Guides */}
          <TabsContent value="destination-guides" className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CountryDisplayCard
                label="From Country"
                country={fromCountryData}
                placeholder={fromCountry || "Select on Itinerary tab"}
                active={activeGuideCountry === "fromCountry"}
                onClick={() => setActiveGuideCountry("fromCountry")}
              />
              <CountryDisplayCard
                label="To County"
                country={toCountryData}
                placeholder={toCountry || "Select on Itinerary tab"}
                active={activeGuideCountry === "toCountry"}
                onClick={() => setActiveGuideCountry("toCountry")}
              />
            </div>

            <div className="border-2 border-[#D4A646] rounded-xl p-5 space-y-6 bg-white">
              <div className="space-y-3">
                <h3 className="font-semibold">Quick Facts</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {(["currency", "language", "religion", "government"] as const).map((field) => (
                    <div key={field} className="space-y-1">
                      <Label className="text-xs capitalize">{field}</Label>
                      <Input
                        className="h-10"
                        placeholder={field[0].toUpperCase() + field.slice(1)}
                        value={guide.quickFacts[field]}
                        onChange={(e) =>
                          setDestinationGuides((prev) => ({
                            ...prev,
                            [activeGuideCountry]: {
                              ...prev[activeGuideCountry],
                              quickFacts: { ...prev[activeGuideCountry].quickFacts, [field]: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold">History &amp; Culture</h3>
                <RichTextEditor
                  value={guide.historyAndCulture}
                  onChange={(v) =>
                    setDestinationGuides((prev) => ({
                      ...prev,
                      [activeGuideCountry]: { ...prev[activeGuideCountry], historyAndCulture: v },
                    }))
                  }
                  placeholder="Lorem ipsum dolor sit amet consectetur. Non."
                  minHeight={120}
                />
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold">City Curiosities</h3>
                {guide.cityCuriosities.map((city, idx) => (
                  <div key={idx} className="space-y-2 border rounded-lg p-3 bg-gray-50/40">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">City Name</Label>
                      <button
                        type="button"
                        onClick={() => removeCity(idx)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <Input
                      className="h-10"
                      placeholder="Lisbon"
                      value={city.cityName}
                      onChange={(e) => updateCity(idx, "cityName", e.target.value)}
                    />
                    <RichTextEditor
                      value={city.description}
                      onChange={(v) => updateCity(idx, "description", v)}
                      placeholder="Lorem ipsum dolor sit amet consectetur. Non."
                      minHeight={80}
                    />
                  </div>
                ))}
                <div className="flex justify-end">
                  <Button
                    type="button"
                    onClick={addCity}
                    disabled={!activeCountryName}
                    className="bg-[#313847] text-white hover:bg-[#3f4d60] h-9 px-4"
                  >
                    Add City
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Useful App */}
          <TabsContent value="useful-app" className="p-6 space-y-3">
            {usefulApps.map((cat) => {
              const meta = APP_CATEGORIES.find((c) => c.name === cat.categoryName);
              const Icon = meta?.icon ?? ArrowRightLeft;
              const expanded = expandedCategory === cat.categoryName;
              return (
                <div key={cat.categoryName} className="border rounded-xl overflow-hidden bg-white">
                  <button
                    type="button"
                    onClick={() => setExpandedCategory(expanded ? null : cat.categoryName)}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <span className={cn("p-2 rounded-md", meta?.color)}>
                        <Icon size={16} />
                      </span>
                      <span className="font-medium text-sm">{cat.categoryName}</span>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                        {cat.apps.length}
                      </span>
                    </div>
                    <ChevronDown
                      size={18}
                      className={cn("text-gray-500 transition-transform", expanded && "rotate-180")}
                    />
                  </button>

                  {expanded && (
                    <div className="border-t px-4 py-3 space-y-2 bg-gray-50/40">
                      {cat.apps.map((app, appIdx) => (
                        <div key={appIdx} className="flex items-center justify-between bg-white border rounded-lg px-3 py-2 text-sm">
                          <span>{app.appName}</span>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingApp({
                                  categoryName: cat.categoryName,
                                  appIdx,
                                  app: { ...app },
                                })
                              }
                              className="text-gray-500 hover:text-[#D4A646]"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setUsefulApps((prev) =>
                                  prev.map((c) =>
                                    c.categoryName === cat.categoryName
                                      ? { ...c, apps: c.apps.filter((_, i) => i !== appIdx) }
                                      : c
                                  )
                                );
                              }}
                              className="text-red-500 hover:text-red-600"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                      <div className="flex justify-end pt-1">
                        <Button
                          size="sm"
                          type="button"
                          onClick={() =>
                            setEditingApp({
                              categoryName: cat.categoryName,
                              appIdx: null,
                              app: { appName: "", iosLink: "", androidLink: "", websiteLink: "" },
                            })
                          }
                          className="bg-[#313847] text-white hover:bg-[#3f4d60] gap-1 h-9 px-3"
                        >
                          <Plus size={14} /> Add New app
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {editingApp && (
              <AppFormModal
                value={editingApp.app}
                onChange={(app) => setEditingApp({ ...editingApp, app })}
                onCancel={() => setEditingApp(null)}
                onSave={() => {
                  setUsefulApps((prev) =>
                    prev.map((c) => {
                      if (c.categoryName !== editingApp.categoryName) return c;
                      const apps = [...c.apps];
                      if (editingApp.appIdx === null) {
                        apps.push(editingApp.app);
                      } else {
                        apps[editingApp.appIdx] = editingApp.app;
                      }
                      return { ...c, apps };
                    })
                  );
                  setEditingApp(null);
                }}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function SlotAttachmentList({
  attachments,
  hasId,
  onUpload,
}: {
  attachments: TimeSlotAttachment[];
  hasId: boolean;
  onUpload: (file: File) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="border-t pt-3 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">Attachments ({attachments.length})</p>
        <Button
          size="sm"
          type="button"
          disabled={!hasId}
          variant="outline"
          className="gap-1 h-9 px-3"
          onClick={() => ref.current?.click()}
        >
          <Upload size={14} /> Add File
        </Button>
        <input
          ref={ref}
          type="file"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onUpload(f);
            if (ref.current) ref.current.value = "";
          }}
        />
      </div>
      {attachments.length > 0 && (
        <ul className="text-xs text-gray-600 space-y-1">
          {attachments.map((a, i) => (
            <li key={i} className="flex items-center gap-2">
              <a href={a.url} target="_blank" rel="noopener" className="text-[#D4A646] hover:underline truncate">
                {a.filename || a.url}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CountrySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={value} onValueChange={(v) => onChange(v ?? "")}>
        <SelectTrigger className="h-10 w-full">
          <SelectValue placeholder="Select country" />
        </SelectTrigger>
        <SelectContent>
          {COUNTRIES.map((c) => (
            <SelectItem key={c.code} value={c.name}>
              <span className="mr-2">{c.flag}</span>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function CountryDisplayCard({
  label,
  country,
  placeholder,
  active,
  onClick,
}: {
  label: string;
  country?: { name: string; flag: string };
  placeholder: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="text-left space-y-1.5 w-full">
      <Label>{label}</Label>
      <div
        className={cn(
          "border rounded-lg h-12 flex items-center gap-2 px-3 bg-white",
          active && "border-[#D4A646] ring-2 ring-[#D4A646]/30"
        )}
      >
        {country ? (
          <>
            <span className="text-2xl">{country.flag}</span>
            <span className="font-medium">{country.name}</span>
          </>
        ) : (
          <span className="text-sm text-gray-400">{placeholder}</span>
        )}
      </div>
    </button>
  );
}

function AppFormModal({
  value,
  onChange,
  onCancel,
  onSave,
}: {
  value: UsefulApp;
  onChange: (v: UsefulApp) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4" onClick={onCancel}>
      <div
        className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-5 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">App Name*</Label>
          <Input
            className="h-10"
            placeholder="Brazil rial x Nigeria Naira"
            value={value.appName}
            onChange={(e) => onChange({ ...value, appName: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-sm">iOS Link</Label>
            <Input
              className="h-10"
              placeholder="https://www.apple.com/app-store/"
              value={value.iosLink}
              onChange={(e) => onChange({ ...value, iosLink: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm">Android Link</Label>
            <Input
              className="h-10"
              placeholder="https://play.google.com/store/games"
              value={value.androidLink}
              onChange={(e) => onChange({ ...value, androidLink: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm">Website Link</Label>
            <Input
              className="h-10"
              placeholder="https://play.google.com/store/games"
              value={value.websiteLink}
              onChange={(e) => onChange({ ...value, websiteLink: e.target.value })}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onCancel} className="h-10 px-4">
            Cancel
          </Button>
          <Button
            onClick={onSave}
            disabled={!value.appName}
            className="bg-[#313847] text-white hover:bg-[#3f4d60] gap-1 h-10 px-4"
          >
            <Plus size={14} /> Save App
          </Button>
        </div>
      </div>
    </div>
  );
}
