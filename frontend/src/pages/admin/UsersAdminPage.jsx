import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Loader2, Pencil, Plus, ShieldAlert, Trash2, Users } from "lucide-react";
import { ownerApi, extractApiError } from "../../services/api.js";
import GlassCard from "../../Components/common/GlassCard.jsx";
import Modal from "../../Components/common/Modal.jsx";
import Pagination from "../../Components/common/Pagination.jsx";
import { TableSkeleton } from "../../Components/common/Skeleton.jsx";
import EmptyState from "../../Components/common/EmptyState.jsx";
import ErrorRetry from "../../Components/common/ErrorRetry.jsx";
import {
  AdminPageHeader,
  ConfirmModal,
  RoleBadge,
  ToastBanner,
  ToggleSwitch,
} from "../../Components/admin/AdminUi.jsx";
import { formatDate } from "../../utils/format.js";

const EMPTY_FORM = { name: "", email: "", password: "", isActive: true };

function validateName(name) {
  const trimmed = String(name || "").trim();
  if (trimmed.length < 2 || trimmed.length > 100) {
    return { ok: false, error: "Name must be between 2 and 100 characters." };
  }
  return { ok: true, value: trimmed };
}

function validateEmail(email) {
  const trimmed = String(email || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  return { ok: true, value: trimmed };
}

export function UsersAdminPage() {
  const { isOwner } = useOutletContext();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadUsers = useCallback(
    async (targetPage = 1) => {
      if (!isOwner) return;
      setLoading(true);
      setError("");
      try {
        const { data, meta: responseMeta } = await ownerApi.listUsers({
          page: targetPage,
          limit: 10,
        });
        setUsers(Array.isArray(data) ? data : []);
        if (responseMeta) setMeta(responseMeta);
      } catch (err) {
        setError(extractApiError(err, "Unable to load users."));
      } finally {
        setLoading(false);
      }
    },
    [isOwner]
  );

  useEffect(() => {
    loadUsers(page);
  }, [page, loadUsers]);

  if (!isOwner) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Owner Access Required"
        description="Only the portfolio owner can manage admin accounts."
      />
    );
  }

  const openCreate = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalOpen(true);
  };

  const openUpdate = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      isActive: Boolean(user.isActive),
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setFormError("");
    setSaving(true);
    try {
      if (editingUser) {
        const nameCheck = validateName(form.name);
        if (!nameCheck.ok) throw new Error(nameCheck.error);

        await ownerApi.updateUser(editingUser._id, {
          name: nameCheck.value,
          isActive: Boolean(form.isActive),
        });
        setNotice({ type: "success", message: `Updated admin "${nameCheck.value}".` });
      } else {
        const nameCheck = validateName(form.name);
        if (!nameCheck.ok) throw new Error(nameCheck.error);

        const emailCheck = validateEmail(form.email);
        if (!emailCheck.ok) throw new Error(emailCheck.error);

        const trimmedPassword = form.password.trim();
        if (trimmedPassword && trimmedPassword.length < 8) {
          throw new Error("Password must be at least 8 characters.");
        }

        const payload = {
          name: nameCheck.value,
          email: emailCheck.value,
          role: "admin",
        };
        if (trimmedPassword) payload.password = trimmedPassword;

        await ownerApi.createUser(payload);
        setNotice({ type: "success", message: `Created admin "${nameCheck.value}".` });
      }
      setModalOpen(false);
      await loadUsers(editingUser ? page : 1);
      if (!editingUser) setPage(1);
    } catch (err) {
      setFormError(extractApiError(err, "Unable to save admin account."));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (user) => {
    if (user.role === "owner") return;
    const nextValue = !user.isActive;
    setUsers((prev) =>
      prev.map((u) => (u._id === user._id ? { ...u, isActive: nextValue } : u))
    );
    try {
      await ownerApi.updateUser(user._id, { isActive: nextValue });
      setNotice({
        type: "success",
        message: `${user.name} is now ${nextValue ? "active" : "deactivated"}.`,
      });
    } catch (err) {
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, isActive: !nextValue } : u))
      );
      setNotice({ type: "error", message: extractApiError(err, "Failed to update availability.") });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await ownerApi.deleteUser(deleteTarget._id);
      setNotice({ type: "success", message: `Deleted admin "${deleteTarget.name}".` });
      setDeleteTarget(null);
      await loadUsers(page);
    } catch (err) {
      setNotice({ type: "error", message: extractApiError(err, "Failed to delete admin.") });
    } finally {
      setDeleting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#080d1d]/80 px-3.5 py-2.5 text-sm text-[#f8fafc] placeholder:text-[#64748b] outline-none focus:border-cyan-400/55";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Admin Users"
        subtitle="Manage Clerk + MongoDB Users accounts. Role is strictly locked to admin — owner accounts cannot be created or modified here."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="prism-button-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" strokeWidth={1.8} />
            Add Admin
          </button>
        }
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      {loading ? (
        <TableSkeleton rows={4} columns={5} />
      ) : error ? (
        <ErrorRetry message={error} onRetry={() => loadUsers(page)} />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Click Add Admin to provision a new admin account."
        />
      ) : (
        <>
          <GlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-white/[0.08] bg-[#080d1d]/75 text-xs uppercase tracking-wider text-[#94a3b8]">
                  <tr>
                    <th className="px-4 py-3.5 font-semibold">User</th>
                    <th className="px-4 py-3.5 font-semibold">Role</th>
                    <th className="px-4 py-3.5 font-semibold">Active</th>
                    <th className="px-4 py-3.5 font-semibold">Created</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {users.map((u) => {
                    const lockedOwner = u.role === "owner";
                    return (
                      <tr key={u._id} className="transition-colors hover:bg-white/[0.03]">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={u.image_url}
                              alt={u.name}
                              className="h-9 w-9 shrink-0 rounded-full border border-white/15 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#f8fafc]">{u.name}</p>
                              <p className="truncate text-xs text-[#94a3b8]">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <RoleBadge role={u.role} />
                        </td>
                        <td className="px-4 py-3.5">
                          <ToggleSwitch
                            checked={u.isActive}
                            disabled={lockedOwner}
                            onChange={() => handleToggleActive(u)}
                            label={`Toggle active status for ${u.name}`}
                          />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#94a3b8]">
                          {formatDate(u.createdAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          {lockedOwner ? (
                            <span className="block text-right text-xs text-[#64748b]">
                              Protected
                            </span>
                          ) : (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openUpdate(u)}
                                aria-label="Update admin"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-blue-400/45 hover:text-blue-200"
                              >
                                <Pencil className="h-4 w-4" strokeWidth={1.6} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(u)}
                                aria-label="Delete admin"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-rose-400/45 hover:bg-rose-500/10 hover:text-rose-200"
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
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

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editingUser ? "Update Admin" : "Create Admin"}
        subtitle='Role is strictly locked to "admin".'
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#cbd5e1]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="admin-user-form"
              disabled={saving}
              className="prism-button-primary inline-flex items-center gap-2 rounded-full px-6 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editingUser ? "Save Changes" : "Create Admin"}
            </button>
          </>
        }
      >
        <form id="admin-user-form" onSubmit={handleSubmit} method="post" className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#cbd5e1]">Full Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Admin Name"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#cbd5e1]">Email *</label>
            <input
              type="email"
              required
              disabled={Boolean(editingUser)}
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="admin@example.com"
              className={`${inputClass} disabled:opacity-60`}
            />
          </div>

          {!editingUser ? (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#cbd5e1]">
                Password (optional, min 8 chars)
              </label>
              <input
                type="password"
                minLength={8}
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Leave blank if pre-invited in Clerk"
                className={inputClass}
              />
              {form.password.length > 0 ? (
                <div className="mt-1 text-xs text-[#94a3b8]">
                  Minimum 8 characters. Clerk checks against breached passwords and strength rules.
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#080d1d]/60 px-4 py-3">
              <span className="text-xs font-medium text-[#cbd5e1]">Account Active</span>
              <ToggleSwitch
                checked={form.isActive}
                onChange={(next) => setForm((p) => ({ ...p, isActive: next }))}
                label="Account Active"
              />
            </div>
          )}

          {formError ? (
            <div role="alert" className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {formError}
            </div>
          ) : null}
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Admin Account?"
        message={`This removes "${deleteTarget?.name}" (${deleteTarget?.email}) from both Clerk and MongoDB Users.`}
        confirmLabel="Delete Admin"
        loading={deleting}
      />
    </div>
  );
}

export default UsersAdminPage;