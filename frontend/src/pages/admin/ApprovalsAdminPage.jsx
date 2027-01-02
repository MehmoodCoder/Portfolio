import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Check, Loader2, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { ownerApi, extractApiError } from "../../services/api.js";
import GlassCard from "../../Components/common/GlassCard.jsx";
import Pagination from "../../Components/common/Pagination.jsx";
import { TableSkeleton } from "../../Components/common/Skeleton.jsx";
import EmptyState from "../../Components/common/EmptyState.jsx";
import ErrorRetry from "../../Components/common/ErrorRetry.jsx";
import {
  AdminPageHeader,
  ConfirmModal,
  StatusPill,
  ToastBanner,
} from "../../Components/admin/AdminUi.jsx";
import { formatDate } from "../../utils/format.js";

const FILTERS = ["pending", "approved", "rejected", "all"];

export function ApprovalsAdminPage() {
  const { isOwner } = useOutletContext();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [actionTarget, setActionTarget] = useState(null); // { item, mode: "approve" | "reject" }
  const [acting, setActing] = useState(false);

  const loadApprovals = useCallback(
    async (targetPage = 1, filter = "pending") => {
      if (!isOwner) return;
      setLoading(true);
      setError("");
      try {
        const params = { page: targetPage, limit: 10 };
        if (filter !== "all") params.status = filter;
        const { data, meta: responseMeta } = await ownerApi.listApprovals(params);
        setItems(Array.isArray(data) ? data : []);
        if (responseMeta) setMeta(responseMeta);
      } catch (err) {
        setError(extractApiError(err, "Unable to load approval requests."));
      } finally {
        setLoading(false);
      }
    },
    [isOwner]
  );

  useEffect(() => {
    loadApprovals(page, statusFilter);
  }, [page, statusFilter, loadApprovals]);

  if (!isOwner) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Owner Access Required"
        description="Only the portfolio owner can review and act on deletion approval requests."
      />
    );
  }

  const handleConfirm = async () => {
    if (!actionTarget || acting) return;
    setActing(true);
    try {
      if (actionTarget.mode === "approve") {
        await ownerApi.approveRequest(actionTarget.item._id);
        setNotice({
          type: "success",
          message: `Approved deletion of "${actionTarget.item.targetTitle}". Record and Cloudinary assets removed.`,
        });
      } else {
        await ownerApi.rejectRequest(actionTarget.item._id);
        setNotice({
          type: "success",
          message: `Rejected deletion of "${actionTarget.item.targetTitle}". Item restored to active.`,
        });
      }
      setActionTarget(null);
      await loadApprovals(page, statusFilter);
    } catch (err) {
      setNotice({
        type: "error",
        message: extractApiError(err, "Failed to process approval request."),
      });
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Approvals Queue"
        subtitle="Review pending_delete requests submitted by admins. Approve to permanently remove with Cloudinary cleanup, or reject to restore."
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => {
              setStatusFilter(filter);
              setPage(1);
            }}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium capitalize transition-all ${
              statusFilter === filter
                ? "border-cyan-400/50 bg-cyan-500/20 text-white"
                : "border-white/10 bg-white/[0.03] text-[#cbd5e1] hover:border-white/25 hover:text-white"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : error ? (
        <ErrorRetry message={error} onRetry={() => loadApprovals(page, statusFilter)} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No approval requests"
          description={`No ${statusFilter === "all" ? "" : statusFilter + " "}deletion requests found.`}
        />
      ) : (
        <>
          <GlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-white/[0.08] bg-[#080d1d]/75 text-xs uppercase tracking-wider text-[#94a3b8]">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold">Item</th>
                    <th className="px-4 py-3.5 font-semibold">Type</th>
                    <th className="px-4 py-3.5 font-semibold">Requested By</th>
                    <th className="px-4 py-3.5 font-semibold">Status</th>
                    <th className="px-4 py-3.5 font-semibold">Date</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {items.map((req) => (
                    <tr key={req._id} className="transition-colors hover:bg-white/[0.03]">
                      <td className="px-4 py-3.5 font-medium text-[#f8fafc]">
                        {req.targetTitle}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] capitalize text-[#cbd5e1]">
                          {req.targetType}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#cbd5e1]">
                        {req.requestedBy?.name || "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusPill status={req.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#94a3b8]">
                        {formatDate(req.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        {req.status === "pending" ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setActionTarget({ item: req, mode: "reject" })}
                              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#cbd5e1] transition-colors hover:border-amber-400/45 hover:text-amber-200"
                            >
                              <X className="h-3.5 w-3.5" strokeWidth={1.7} />
                              Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => setActionTarget({ item: req, mode: "approve" })}
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200 transition-colors hover:bg-emerald-500/25"
                            >
                              {acting && actionTarget?.item._id === req._id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="h-3.5 w-3.5" strokeWidth={1.7} />
                              )}
                              Approve
                            </button>
                          </div>
                        ) : (
                          <span className="block text-right text-xs text-[#64748b]">
                            Reviewed {formatDate(req.reviewedAt)}
                          </span>
                        )}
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

      <ConfirmModal
        open={Boolean(actionTarget)}
        onClose={() => setActionTarget(null)}
        onConfirm={handleConfirm}
        danger={actionTarget?.mode === "approve"}
        title={
          actionTarget?.mode === "approve"
            ? "Approve Permanent Deletion?"
            : "Reject Deletion Request?"
        }
        message={
          actionTarget?.mode === "approve"
            ? `Permanently delete "${actionTarget?.item?.targetTitle}" from MongoDB and remove all its Cloudinary assets?`
            : `Restore "${actionTarget?.item?.targetTitle}" back to active status?`
        }
        confirmLabel={actionTarget?.mode === "approve" ? "Approve & Delete" : "Reject & Restore"}
        loading={acting}
      />
    </div>
  );
}

export default ApprovalsAdminPage;
