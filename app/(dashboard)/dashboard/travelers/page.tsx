"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, Pencil, Trash2, EyeOff, Eye, Copy } from "lucide-react";
import { toast } from "sonner";
import { travelersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/shared/pagination";
import { DeleteDialog } from "@/components/shared/delete-dialog";

export default function TravelersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());

  const togglePassword = (id: string) => {
    setVisiblePasswords((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyPassword = (id: string, password: string) => {
    navigator.clipboard.writeText(password).then(() => {
      toast.success("Password copied to clipboard");
    });
  };

  const { data, isLoading } = useQuery({
    queryKey: ["travelers", page, search],
    queryFn: () => travelersApi.getAll({ page, limit: 10, search }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => travelersApi.delete(id),
    onSuccess: () => {
      toast.success("Traveler deleted");
      queryClient.invalidateQueries({ queryKey: ["travelers"] });
      setDeleteId(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const travelers = data?.data?.data?.items || [];
  const meta = data?.data?.data?.meta;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-[#D4A646]">Travelers</h1>
          <p className="text-sm text-gray-500">Create and manage Travelers</p>
        </div>
        <Link href="/dashboard/travelers/create">
          <Button className="gap-2 bg-[#313847] text-white hover:bg-[#3f4d60]">
            <Plus size={16} /> Add new Traveler
          </Button>
        </Link>
      </div>

      <div className="relative">
        <Search
          className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"
          size={16}
        />
        <Input
          placeholder="Search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="pl-9"
        />
      </div>

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#D4A646] text-white">
              <th className="px-4 py-3 text-left font-medium">Travelers Name</th>
              <th className="px-4 py-3 text-left font-medium">Email</th>
              <th className="px-4 py-3 text-left font-medium">CPF</th>
              <th className="px-4 py-3 text-left font-medium">Date of Birth</th>
              <th className="px-4 py-3 text-left font-medium">Password</th>
              <th className="px-4 py-3 text-left font-medium">Total Trip</th>
              <th className="px-4 py-3 text-left font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              : travelers.map((t: Record<string, unknown>) => (
                  <tr
                    key={t._id as string}
                    className="border-b transition-colors hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 font-medium">{t.name as string}</td>
                    <td className="px-4 py-3">{t.email as string}</td>
                    <td className="px-4 py-3">{(t.cpf as string) || "-"}</td>
                    <td className="px-4 py-3">
                      {t.dateOfBirth
                        ? new Date(t.dateOfBirth as string).toLocaleDateString("en-GB")
                        : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <PasswordCell
                        password={(t.plainPassword as string) || ""}
                        visible={visiblePasswords.has(t._id as string)}
                        onToggle={() => togglePassword(t._id as string)}
                        onCopy={() => copyPassword(t._id as string, (t.plainPassword as string) || "")}
                      />
                    </td>
                    <td className="px-4 py-3">{(t.totalTrips as number) ?? 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/dashboard/travelers/${t._id as string}/edit`}>
                          <button className="text-gray-500 hover:text-[#313847]">
                            <Pencil size={16} />
                          </button>
                        </Link>
                        <button
                          onClick={() => setDeleteId(t._id as string)}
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
        {!isLoading && travelers.length === 0 && (
          <div className="py-12 text-center text-gray-400">No travelers found</div>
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
        title="Delete Traveler"
        description="Are you sure you want to delete this traveler?"
      />
    </div>
  );
}

function PasswordCell({
  password,
  visible,
  onToggle,
  onCopy,
}: {
  password: string;
  visible: boolean;
  onToggle: () => void;
  onCopy: () => void;
}) {
  if (!password) {
    return <span className="text-gray-400 text-xs">—</span>;
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="font-mono text-sm tracking-wider">
        {visible ? password : "••••••••"}
      </span>
      <button
        type="button"
        onClick={onToggle}
        className="text-gray-400 transition-colors hover:text-[#313847]"
        title={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
      <button
        type="button"
        onClick={onCopy}
        className="text-gray-400 transition-colors hover:text-[#313847]"
        title="Copy password"
      >
        <Copy size={15} />
      </button>
    </div>
  );
}
