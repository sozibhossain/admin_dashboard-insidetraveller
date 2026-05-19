"use client";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Map, Users, Building2 } from "lucide-react";
import { dashboardApi } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { getUserDisplayName } from "@/lib/profile";

export default function DashboardPage() {
  const { data: session } = useSession();
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => dashboardApi.getStats(),
  });

  const { data: chartData, isLoading: chartLoading } = useQuery({
    queryKey: ["dashboard-chart"],
    queryFn: () => dashboardApi.getChart(),
  });

  const stats = statsData?.data?.data?.overview;
  const chart = chartData?.data?.data?.months || [];
  const userName = getUserDisplayName(session?.user);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#D4A646]">
          Dashboard Overview
        </h1>
        <p className="text-gray-500 text-sm">
          Welcome back, {userName}. Overview of your travel agency.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statsLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))
        ) : (
          <>
            <StatCard
              title="Total Trips"
              value={stats?.totalTrips ?? 0}
              icon={<Map size={24} />}
            />
            <StatCard
              title="Total Travelers"
              value={stats?.totalTravelers ?? 0}
              icon={<Users size={24} />}
            />
            <StatCard
              title="Total Suppliers"
              value={stats?.totalSuppliers ?? 0}
              icon={<Building2 size={24} />}
            />
          </>
        )}
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        {chartLoading ? (
          <Skeleton className="h-64" />
        ) : (
          <>
            <div className="flex items-center gap-6 mb-4 text-sm">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#8884d8] inline-block" />
                Total Travelers
              </span>
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ff7b7b] inline-block" />
                Total Trips
              </span>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chart} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="travelers" name="Total Travelers" fill="#8884d8" radius={[3, 3, 0, 0]} />
                <Bar dataKey="trips" name="Total Trips" fill="#ff7b7b" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
      <div className="w-12 h-12 bg-[#1e2535] rounded-xl flex items-center justify-center text-white">
        {icon}
      </div>
    </div>
  );
}
