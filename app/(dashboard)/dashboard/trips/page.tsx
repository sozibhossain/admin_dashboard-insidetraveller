"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Filter, Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { tripsApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/shared/pagination";
import { DeleteDialog } from "@/components/shared/delete-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ManagedImage } from "@/components/shared/managed-image";

export default function TripsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#D4A646]">Trips</h1>
          <p className="text-gray-500 text-sm">Create and manage travel itineraries</p>
        </div>
        <Link href="/dashboard/trips/create">
          <Button className="bg-[#313847] hover:bg-[#3f4d60] text-white gap-2">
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
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-500" />
          <Select value={status} onValueChange={(v) => { setStatus(v ?? "All"); setPage(1); }}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="Ongoing">Ongoing</SelectItem>
              <SelectItem value="End">End</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#D4A646] text-white">
              <th className="px-4 py-3 text-left font-medium">Hero Image</th>
              <th className="px-4 py-3 text-left font-medium">Trips Name</th>
              <th className="px-4 py-3 text-left font-medium">Destination</th>
              <th className="px-4 py-3 text-left font-medium">Start Date</th>
              <th className="px-4 py-3 text-left font-medium">End Date</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Action</th>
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
                  <tr key={trip._id as string} className="border-b hover:bg-gray-50 transition-colors">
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
                        <div className="w-12 h-9 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">
                          No img
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">{trip.name as string}</td>
                    <td className="px-4 py-3">{trip.toCountry as string}</td>
                    <td className="px-4 py-3">
                      {new Date(trip.startDate as string).toLocaleDateString("en-GB", {
                        day: "2-digit", month: "2-digit", year: "numeric",
                      }).replace(/\//g, "/")}
                    </td>
                    <td className="px-4 py-3">
                      {new Date(trip.endDate as string).toLocaleDateString("en-GB", {
                        day: "2-digit", month: "2-digit", year: "numeric",
                      }).replace(/\//g, "/")}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          trip.status === "Ongoing"
                            ? "bg-amber-100 text-amber-700 border-amber-200"
                            : "bg-green-100 text-green-700 border-green-200"
                        }
                        variant="outline"
                      >
                        {trip.status as string}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/dashboard/trips/${trip._id as string}`}>
                          <button className="text-gray-500 hover:text-[#313847]">
                            <Eye size={16} />
                          </button>
                        </Link>
                        <Link href={`/dashboard/trips/${trip._id as string}/edit`}>
                          <button className="text-gray-500 hover:text-[#313847]">
                            <Pencil size={16} />
                          </button>
                        </Link>
                        <button
                          onClick={() => setDeleteId(trip._id as string)}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 size={16} />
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
