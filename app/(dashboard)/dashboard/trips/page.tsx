"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Filter, Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { tripsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/shared/pagination";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import { ManagedImage } from "@/components/shared/managed-image";
import { cn } from "@/lib/utils";

const STATUS_TABS: { label: string; value: string; activeClass: string }[] = [
  { label: "All", value: "All", activeClass: "bg-[#313847] text-white" },
  { label: "End", value: "End", activeClass: "bg-green-100 text-green-700 border border-green-300" },
  { label: "Ongoing", value: "Ongoing", activeClass: "bg-amber-100 text-amber-700 border border-amber-300" },
];

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });

export default function TripsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [showFilter, setShowFilter] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["trips", page, search, status],
    queryFn: () => tripsApi.getAll({ page, limit: 10, search, status }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => tripsApi.delete(id),
    onSuccess: () => {
      toast.success("Trip deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      setDeleteId(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const trips = data?.data?.data?.items || [];
  const meta = data?.data?.data?.meta;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#D4A646]">Trips</h1>
          <p className="text-gray-500 text-sm">Create and manage travel itineraries</p>
        </div>
        <Link href="/dashboard/trips/create">
          <Button className="bg-[#313847] hover:bg-[#3f4d60] text-white gap-2 h-10 px-4">
            <Plus size={16} /> Add new Trips
          </Button>
        </Link>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <Input
            placeholder="Search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9 h-10 rounded-lg"
          />
        </div>
        <div className="relative">
          <Button
            type="button"
            onClick={() => setShowFilter((v) => !v)}
            className="bg-[#313847] hover:bg-[#3f4d60] text-white gap-2 h-10 px-4 min-w-30"
          >
            <Filter size={16} /> Filter
          </Button>
          {showFilter && (
            <div className="absolute right-0 top-12 z-10 bg-white shadow-lg rounded-xl p-3 space-y-2 w-44 border">
              {STATUS_TABS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => { setStatus(s.value); setPage(1); setShowFilter(false); }}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    status === s.value ? s.activeClass : "text-gray-600 hover:bg-gray-100"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Status chips visible when something other than All is selected */}
      {status !== "All" && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Filtered by:</span>
          <span
            className={cn(
              "inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium border",
              status === "End"
                ? "bg-green-100 text-green-700 border-green-300"
                : "bg-amber-100 text-amber-700 border-amber-300"
            )}
          >
            {status}
            <button onClick={() => { setStatus("All"); setPage(1); }} className="hover:opacity-70">×</button>
          </span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#D4A646] text-white">
              <th className="px-4 py-3 text-left font-medium first:rounded-tl-xl">Hero Image</th>
              <th className="px-4 py-3 text-left font-medium">Trips Name</th>
              <th className="px-4 py-3 text-left font-medium">Destination</th>
              <th className="px-4 py-3 text-left font-medium">Start Date</th>
              <th className="px-4 py-3 text-left font-medium">End Date</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium last:rounded-tr-xl">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <Skeleton className="h-5 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              : trips.map((trip: Record<string, unknown>) => (
                  <tr key={trip._id as string} className="border-b last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      {(trip.heroImage as { url?: string })?.url ? (
                        <ManagedImage
                          src={(trip.heroImage as { url: string }).url}
                          alt={trip.name as string}
                          width={48}
                          height={36}
                          className="rounded object-cover w-12 h-9"
                        />
                      ) : (
                        <div className="w-12 h-9 bg-gray-200 rounded flex items-center justify-center text-[10px] text-gray-400">
                          No img
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">{trip.name as string}</td>
                    <td className="px-4 py-3 text-gray-700">{trip.toCountry as string}</td>
                    <td className="px-4 py-3 text-gray-700">{fmt(trip.startDate as string)}</td>
                    <td className="px-4 py-3 text-gray-700">{fmt(trip.endDate as string)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center px-3 py-1 rounded-md text-xs font-medium",
                          trip.status === "Ongoing"
                            ? "bg-amber-50 text-amber-600 border border-amber-200"
                            : "bg-green-50 text-green-600 border border-green-200"
                        )}
                      >
                        {trip.status as string}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Link href={`/dashboard/trips/${trip._id as string}`} aria-label="View">
                          <Eye size={18} className="text-gray-600 hover:text-[#313847]" />
                        </Link>
                        <Link href={`/dashboard/trips/${trip._id as string}/edit`} aria-label="Edit">
                          <Pencil size={18} className="text-gray-600 hover:text-[#313847]" />
                        </Link>
                        <button
                          onClick={() => setDeleteId(trip._id as string)}
                          className="text-red-500 hover:text-red-600"
                          aria-label="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>

        {!isLoading && trips.length === 0 && (
          <div className="text-center py-12 text-gray-400">No trips found</div>
        )}
      </div>

      {meta && (
        <Pagination
          page={page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
          total={meta.total}
          limit={meta.limit}
        />
      )}

      <DeleteDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
        title="Delete Trip"
        description="Are you sure you want to delete this trip? This action cannot be undone."
      />
    </div>
  );
}
