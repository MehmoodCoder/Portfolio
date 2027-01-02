import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Loader2, Save, ShieldAlert } from "lucide-react";
import { ownerApi, extractApiError } from "../../services/api.js";
import GlassCard from "../../Components/common/GlassCard.jsx";
import { FormSectionSkeleton } from "../../Components/common/Skeleton.jsx";
import EmptyState from "../../Components/common/EmptyState.jsx";
import ErrorRetry from "../../Components/common/ErrorRetry.jsx";
import { AdminPageHeader, ToastBanner } from "../../Components/admin/AdminUi.jsx";

const LIMIT_FIELDS = [
  { key: "projects", label: "Projects Limit", hint: "Default: 3" },
  { key: "certificates", label: "Certificates Limit", hint: "Default: 7" },
  { key: "experience", label: "Experience Limit", hint: "Default: 3" },
  { key: "blogs", label: "Blogs Limit", hint: "Default: 6" },
];

export function SettingsAdminPage() {
  const { isOwner } = useOutletContext();
  const [limits, setLimits] = useState({
    projects: 3,
    certificates: 7,
    experience: 3,
    blogs: 6,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const loadSettings = useCallback(async () => {
    if (!isOwner) return;
    setLoading(true);
    setError("");
    try {
      const { data } = await ownerApi.getSetting();
      if (data?.limits) setLimits(data.limits);
    } catch (err) {
      setError(extractApiError(err, "Unable to load display limit settings."));
    } finally {
      setLoading(false);
    }
  }, [isOwner]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  if (!isOwner) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Owner Access Required"
        description="Only the portfolio owner can modify public display limits."
      />
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const payload = {
        limits: {
          projects: Number(limits.projects),
          certificates: Number(limits.certificates),
          experience: Number(limits.experience),
          blogs: Number(limits.blogs),
        },
      };
      const { data } = await ownerApi.updateSetting(payload);
      if (data?.limits) setLimits(data.limits);
      setNotice({ type: "success", message: "Public display limits updated successfully." });
    } catch (err) {
      setNotice({
        type: "error",
        message: extractApiError(err, "Failed to update display limits."),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex w-full flex-col items-center justify-center space-y-6">
      <div className="w-full max-w-4xl">
        <AdminPageHeader
          title="Homepage Display Limits"
          subtitle="Manage the maximum number of items featured across each public portfolio section."
        />
      </div>

      <div className="w-full max-w-4xl">
        <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />
      </div>

      {loading ? (
        <GlassCard className="w-full max-w-4xl p-6 sm:p-8">
          <FormSectionSkeleton rows={4} />
        </GlassCard>
      ) : error ? (
        <div className="w-full max-w-4xl">
          <ErrorRetry message={error} onRetry={loadSettings} />
        </div>
      ) : (
        <GlassCard className="w-full max-w-4xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              {LIMIT_FIELDS.map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <label
                    htmlFor={`limit-${field.key}`}
                    className="text-xs font-medium text-[#cbd5e1]"
                  >
                    {field.label}
                  </label>
                  <input
                    id={`limit-${field.key}`}
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={limits[field.key] ?? 1}
                    onChange={(e) =>
                      setLimits((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#080d1d]/80 px-4 py-2.5 text-sm text-[#f8fafc] outline-none focus:border-cyan-400/55"
                  />
                  <p className="text-[11px] text-[#94a3b8]">{field.hint}</p>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="prism-button-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.7} />
              ) : (
                <Save className="h-4 w-4" strokeWidth={1.7} />
              )}
              Save Display Limits
            </button>
          </form>
        </GlassCard>
      )}
    </div>
  );
}

export default SettingsAdminPage;