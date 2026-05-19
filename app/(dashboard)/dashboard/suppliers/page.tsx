"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Filter, Eye, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { suppliersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

const CATEGORIES = [
  "All",
  "Tour Operator",
  "Hotel",
  "Restaurant",
  "Transport",
  "Guide",
  "Other",
];

export default function SuppliersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["suppliers", page, search, category],
    queryFn: () =>
      suppliersApi.getAll({
        page,
        limit: 10,
        search,
        category: category === "All" ? undefined : category,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => suppliersApi.delete(id),
    onSuccess: () => {
      toast.success("Supplier deleted");
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      setDeleteId(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const suppliers = data?.data?.data?.items || [];
  const meta = data?.data?.data?.meta;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#D4A646]">Suppliers</h1>
          <p className="text-gray-500 text-sm">Create and manage Suppliers</p>
        </div>
        <Link href="/dashboard/suppliers/create">
          <Button className="bg-[#313847] hover:bg-[#3f4d60] text-white gap-2">
            <Plus size={16} /> Add new Suppliers
          </Button>
        </Link>
      </div>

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
          <Select value={category} onValueChange={(v) => { setCategory(v ?? "All"); setPage(1); }}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#D4A646] text-white">
              <th className="px-4 py-3 text-left font-medium">Supplier Logo</th>
              <th className="px-4 py-3 text-left font-medium">Supplier Name</th>
              <th className="px-4 py-3 text-left font-medium">Country Name</th>
              <th className="px-4 py-3 text-left font-medium">Email</th>
              <th className="px-4 py-3 text-left font-medium">Phone Number</th>
              <th className="px-4 py-3 text-left font-medium">Category</th>
              <th className="px-4 py-3 text-left font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              : suppliers.map((s: Record<string, unknown>) => (
                  <tr key={s._id as string} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      {(s.logo as { url?: string })?.url ? (
                        <ManagedImage
                          src={(s.logo as { url: string }).url}
                          alt={s.name as string}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">
                          N/A
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">{s.name as string}</td>
                    <td className="px-4 py-3">{s.country as string}</td>
                    <td className="px-4 py-3">{s.email as string}</td>
                    <td className="px-4 py-3">{(s.phone as string) || "—"}</td>
                    <td className="px-4 py-3">{s.category as string}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/dashboard/suppliers/${s._id as string}`}>
                          <button className="text-gray-500 hover:text-[#313847]">
                            <Eye size={16} />
                          </button>
                        </Link>
                        <Link href={`/dashboard/suppliers/${s._id as string}/edit`}>
                          <button className="text-gray-500 hover:text-[#313847]">
                            <Pencil size={16} />
                          </button>
                        </Link>
                        <button
                          onClick={() => setDeleteId(s._id as string)}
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
        {!isLoading && suppliers.length === 0 && (
          <div className="text-center py-12 text-gray-400">No suppliers found</div>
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
        title="Delete Supplier"
        description="Are you sure you want to delete this supplier?"
      />
    </div>
  );
}
