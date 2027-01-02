import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  FileUser,
  FolderKanban,
  ShieldCheck,
  Users,
} from "lucide-react";
import { adminApi, ownerApi, extractApiError } from "../../services/api.js";
import GlassCard from "../../Components/common/GlassCard.jsx";
import Pagination from "../../Components/common/Pagination.jsx";
import { Skeleton, TableSkeleton } from "../../Components/common/Skeleton.jsx";
import EmptyState from "../../Components/common/EmptyState.jsx";
import ErrorRetry from "../../Components/common/ErrorRetry.jsx";
import { AdminPageHeader, RoleBadge } from "../../Components/admin/AdminUi.jsx";
import { formatDate } from "../../utils/format.js";

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/15 bg-[#0d1429]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
      <p className="mb-1 font-semibold text-[#f8fafc]">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} style={{ color: entry.color }} className="font-medium">
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

export function AdminOverviewPage() {
  const { isOwner } = useOutletContext();
  const [overview, setOverview] = useState(null);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [adminCount, setAdminCount] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async (targetPage = 1) => {
    setLoading(true);
    setError("");
    try {
      const { data, meta: responseMeta } = await adminApi.getOverview({
        page: targetPage,
        limit: 10,
      });
      setOverview(data || null);
      if (responseMeta) setMeta(responseMeta);

      if (isOwner) {
        try {
          const usersRes = await ownerApi.listUsers({ page: 1, limit: 50 });
          const active = (usersRes.data || []).filter((u) => u.isActive).length;
          setAdminCount(active);
        } catch {
          setAdminCount(null);
        }
      }
    } catch (err) {
      setError(extractApiError(err, "Unable to load dashboard overview."));
    } finally {
      setLoading(false);
    }
  }, [isOwner]);

  useEffect(() => {
    loadOverview(page);
  }, [page, loadOverview]);

  const metrics = useMemo(() => overview?.metrics || {}, [overview?.metrics]);
  const recentLogs = useMemo(
    () => (Array.isArray(overview?.recentLogs) ? overview.recentLogs : []),
    [overview?.recentLogs]
  );

  const kpis = [
    {
      label: "Projects",
      total: metrics.projects?.total ?? 0,
      sub: `${metrics.projects?.visible ?? 0} visible`,
      icon: FolderKanban,
      accent: "text-cyan-300 border-cyan-400/25 bg-cyan-500/10",
    },
    {
      label: "Certificates",
      total: metrics.certificates?.total ?? 0,
      sub: `${metrics.certificates?.visible ?? 0} visible`,
      icon: Award,
      accent: "text-blue-300 border-blue-400/25 bg-blue-500/10",
    },
    {
      label: "Experience",
      total: metrics.experience?.total ?? 0,
      sub: `${metrics.experience?.visible ?? 0} visible`,
      icon: Briefcase,
      accent: "text-indigo-300 border-indigo-400/25 bg-indigo-500/10",
    },
    {
      label: "Blogs",
      total: metrics.blogs?.total ?? 0,
      sub: `${metrics.blogs?.visible ?? 0} visible`,
      icon: BookOpen,
      accent: "text-violet-300 border-violet-400/25 bg-violet-500/10",
    },
    {
      label: "Resumes",
      total: metrics.resumes?.total ?? 0,
      sub: "PDF versions",
      icon: FileUser,
      accent: "text-emerald-300 border-emerald-400/25 bg-emerald-500/10",
    },
    ...(isOwner
      ? [
          {
            label: "Pending Approvals",
            total: metrics.pendingApprovals ?? 0,
            sub: "Awaiting review",
            icon: ShieldCheck,
            accent: "text-amber-200 border-amber-400/30 bg-amber-500/10",
          },
          {
            label: "Active Admins",
            total: (adminCount - 1) ?? "—", // Exclude owner from count
            sub: "Currently active",
            icon: Users,
            accent: "text-pink-200 border-pink-400/25 bg-pink-500/10",
          },
        ]
      : []),
  ];

  // Build glowing line chart series from recent activity timestamps
  const activitySeries = useMemo(() => {
    const countsByDay = new Map();
    for (const log of recentLogs) {
      const label = formatDate(log.createdAt) || "Recent";
      countsByDay.set(label, (countsByDay.get(label) || 0) + 1);
    }
    if (countsByDay.size === 0) {
      return [{ day: "Today", actions: 0 }];
    }
    return [...countsByDay.entries()]
      .reverse()
      .map(([day, actions]) => ({ day, actions }));
  }, [recentLogs]);

  // Content total vs visible area chart
  const contentSeries = useMemo(
    () => [
      {
        name: "Projects",
        total: metrics.projects?.total ?? 0,
        visible: metrics.projects?.visible ?? 0,
      },
      {
        name: "Certificates",
        total: metrics.certificates?.total ?? 0,
        visible: metrics.certificates?.visible ?? 0,
      },
      {
        name: "Experience",
        total: metrics.experience?.total ?? 0,
        visible: metrics.experience?.visible ?? 0,
      },
      {
        name: "Blogs",
        total: metrics.blogs?.total ?? 0,
        visible: metrics.blogs?.visible ?? 0,
      },
    ],
    [metrics]
  );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Dashboard Overview"
        subtitle="Live portfolio metrics, content distribution, and audit activity logs."
      />

      {error ? (
        <ErrorRetry message={error} onRetry={() => loadOverview(page)} />
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((item) => {
              const Icon = item.icon;
              return (
                <GlassCard key={item.label} hover className="flex items-center gap-4 p-5">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${item.accent}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <div className="min-w-0">
                    {loading ? (
                      <Skeleton className="mb-1.5 h-7 w-12" />
                    ) : (
                      <p className="font-display text-2xl font-bold text-[#f8fafc]">
                        {item.total}
                      </p>
                    )}
                    <p className="truncate text-xs font-medium text-[#cbd5e1]">{item.label}</p>
                    <p className="text-[11px] text-[#94a3b8]">{item.sub}</p>
                  </div>
                </GlassCard>
              );
            })}
          </div>

          {/* Recharts Graphs */}
          <div className="grid gap-6 lg:grid-cols-2">
            <GlassCard className="p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="font-display text-lg font-semibold text-[#f8fafc]">
                  Recent Activity Trend
                </h2>
                <p className="text-xs text-[#94a3b8]">Audit events per day from current log page</p>
              </div>
              <div className="h-64 w-full">
                {loading ? (
                  <Skeleton className="h-full w-full rounded-xl" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={activitySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                      <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                      <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                      <Tooltip content={<ChartTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="actions"
                        name="Actions"
                        stroke="#22D3EE"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: "#22D3EE", stroke: "#0d1429", strokeWidth: 2 }}
                        activeDot={{ r: 6, fill: "#3B82F6" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </GlassCard>

            <GlassCard className="p-5 sm:p-6">
              <div className="mb-4">
                <h2 className="font-display text-lg font-semibold text-[#f8fafc]">
                  Content Inventory vs Visible
                </h2>
                <p className="text-xs text-[#94a3b8]">Total records compared with publicly visible items</p>
              </div>
              <div className="h-64 w-full">
                {loading ? (
                  <Skeleton className="h-full w-full rounded-xl" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={contentSeries}>
                      <defs>
                        <linearGradient id="prismTotalGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366F1" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="prismVisGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.45} />
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                      <Tooltip content={<ChartTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="total"
                        name="Total"
                        stroke="#4F46E5"
                        strokeWidth={2}
                        fill="url(#prismTotalGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="visible"
                        name="Visible"
                        stroke="#8B5CF6"
                        strokeWidth={2}
                        fill="url(#prismVisGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </GlassCard>
          </div>

          {/* Activity Logs Table */}
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#f8fafc]">
              Activity Logs
            </h2>

            {loading ? (
              <TableSkeleton rows={5} columns={5} />
            ) : recentLogs.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No activity logs yet"
                description="Creates, updates, visibility toggles, and approval actions will be recorded here."
              />
            ) : (
              <>
                <GlassCard className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-sm">
                      <thead className="border-b border-white/[0.08] bg-[#080d1d]/70 text-xs uppercase tracking-wider text-[#94a3b8]">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Actor</th>
                          <th className="px-4 py-3 font-semibold">Role</th>
                          <th className="px-4 py-3 font-semibold">Action</th>
                          <th className="px-4 py-3 font-semibold">Summary</th>
                          <th className="px-4 py-3 font-semibold">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {recentLogs.map((log) => (
                          <tr key={log._id} className="transition-colors hover:bg-white/[0.03]">
                            <td className="px-4 py-3 font-medium text-[#f8fafc]">
                              {log.actorName}
                            </td>
                            <td className="px-4 py-3">
                              <RoleBadge role={log.actorRole} />
                            </td>
                            <td className="px-4 py-3">
                              <span className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200">
                                {log.actionType}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-[#cbd5e1]">{log.summary}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-xs text-[#94a3b8]">
                              {formatDate(log.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </GlassCard>

                <Pagination
                  page={meta.page || page}
                  totalPages={meta.totalPages || 1}
                  total={meta.total}
                  limit={meta.limit}
                  onPageChange={(next) => setPage(next)}
                />
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default AdminOverviewPage;
