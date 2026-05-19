"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ChevronRight, Pencil } from "lucide-react";
import { tripsApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ManagedImage } from "@/components/shared/managed-image";

export default function TripDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const { data, isLoading } = useQuery({
    queryKey: ["trip", id],
    queryFn: () => tripsApi.getById(id),
  });

  const trip = data?.data?.data?.trip;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!trip) {
    return <div className="text-gray-400 text-center py-12">Trip not found</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <Link href="/dashboard/trips" className="hover:text-[#D4A646]">Trips</Link>
          <ChevronRight size={14} />
          <span className="text-[#D4A646] font-medium">{trip.name}</span>
        </div>
        <Link href={`/dashboard/trips/${id}/edit`}>
          <Button className="bg-[#313847] hover:bg-[#3f4d60] text-white gap-2">
            <Pencil size={14} /> Edit
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {trip.heroImage?.url && (
          <ManagedImage
            src={trip.heroImage.url}
            alt={trip.name}
            width={1200}
            height={300}
            className="w-full h-48 object-cover"
          />
        )}
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-semibold">{trip.name}</h2>
              <p className="text-gray-500 text-sm">{trip.fromCountry} → {trip.toCountry}</p>
            </div>
            <Badge className={trip.status === "Ongoing" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"} variant="outline">
              {trip.status}
            </Badge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t">
            {[
              { label: "Start Date", value: new Date(trip.startDate).toLocaleDateString() },
              { label: "End Date", value: new Date(trip.endDate).toLocaleDateString() },
              { label: "Departure", value: new Date(trip.departureDate).toLocaleDateString() },
              { label: "Time", value: trip.departureTime },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                <p className="text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>

          {trip.travelers?.length > 0 && (
            <div className="pt-4 border-t">
              <p className="text-sm font-medium mb-2">Travelers ({trip.travelers.length})</p>
              <div className="flex flex-wrap gap-2">
                {trip.travelers.map((t: Record<string, unknown>) => (
                  <span key={t._id as string} className="text-xs bg-gray-100 px-2 py-1 rounded-full">
                    {t.name as string}
                  </span>
                ))}
              </div>
            </div>
          )}

          {trip.itinerary?.length > 0 && (
            <div className="pt-4 border-t space-y-3">
              <p className="text-sm font-semibold">Itinerary ({trip.itinerary.length} days)</p>
              {trip.itinerary.map((day: Record<string, unknown>) => (
                <div key={day.dayNumber as number} className="border rounded-lg p-3">
                  <p className="font-medium text-sm mb-1">
                    Day {day.dayNumber as number} — {new Date(day.date as string).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" })}
                  </p>
                  {(day.timeSlots as unknown[]).length === 0 ? (
                    <p className="text-xs text-gray-400">No time slots</p>
                  ) : (
                    <div className="space-y-1">
                      {(day.timeSlots as Record<string, unknown>[]).map((slot, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                          <span className="font-medium">{slot.activityTime as string}</span>
                          <span>—</span>
                          <span>{slot.activityTitle as string}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
