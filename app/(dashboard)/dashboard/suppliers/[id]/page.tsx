"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ChevronRight, Pencil } from "lucide-react";
import { suppliersApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ManagedImage } from "@/components/shared/managed-image";

export default function SupplierDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const { data, isLoading } = useQuery({
    queryKey: ["supplier", id],
    queryFn: () => suppliersApi.getById(id),
  });

  const supplier = data?.data?.data?.supplier;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <Link href="/dashboard/suppliers" className="hover:text-[#D4A646]">Suppliers</Link>
          <ChevronRight size={14} />
          <span className="text-[#D4A646] font-medium">Supplier Detail</span>
        </div>
        <Link href={`/dashboard/suppliers/${id}/edit`}>
          <Button className="bg-[#313847] hover:bg-[#3f4d60] text-white gap-2">
            <Pencil size={14} /> Edit
          </Button>
        </Link>
      </div>

      {supplier && (
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-4">
            {supplier.logo?.url ? (
              <ManagedImage
                src={supplier.logo.url}
                alt={supplier.name}
                width={64}
                height={64}
                className="rounded-xl object-cover"
              />
            ) : (
              <div className="w-16 h-16 bg-gray-200 rounded-xl flex items-center justify-center text-gray-400 text-xl">
                {supplier.name?.[0]}
              </div>
            )}
            <div>
              <h2 className="text-xl font-semibold">{supplier.name}</h2>
              <span className="text-sm text-gray-500">{supplier.category}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t">
            {[
              { label: "Email", value: supplier.email },
              { label: "Phone", value: supplier.phone || "—" },
              { label: "Country", value: supplier.country },
              { label: "Status", value: supplier.isActive ? "Active" : "Inactive" },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                <p className="text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
