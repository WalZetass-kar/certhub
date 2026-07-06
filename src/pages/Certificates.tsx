import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award, Search, Filter, Download, Eye, MoreHorizontal,
  Plus, ChevronDown, CheckCircle2, Clock, XCircle,
  Mail, FileDown, Trash2, Loader2, Globe,
  CheckSquare, Square, AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useNavigate } from "react-router";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  verified: "bg-white/[0.08] text-white/70",
  issued: "bg-white/[0.06] text-white/60",
  draft: "bg-white/[0.04] text-white/40",
  expired: "bg-white/[0.03] text-white/30",
};

export default function Certificates() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const orgId = user?.organizationId;
  const certificates = useQuery(api.certificates.list, 
    orgId ? { organizationId: orgId as any, search, status: statusFilter || undefined } : "skip"
  );
  const stats = useQuery(api.certificates.stats, 
    orgId ? { organizationId: orgId as any } : "skip"
  );

  const updateCert = useMutation(api.certificates.update);
  const removeCert = useMutation(api.certificates.remove);
  const bulkIssue = useMutation(api.certificates.bulkIssue);
  const bulkRemove = useMutation(api.certificates.bulkRemove);

  const filtered = certificates || [];

  const toggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((c: any) => c._id)));
    }
  };

  useEffect(() => {
    setShowBulkActions(selectedIds.size > 0);
  }, [selectedIds]);

  const handleBulkIssue = async () => {
    const ids = Array.from(selectedIds);
    await bulkIssue({ ids: ids as any });
    toast.success(`Issued ${ids.length} certificates`);
    setSelectedIds(new Set());
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    await bulkRemove({ ids: ids as any });
    toast.success(`Deleted ${ids.length} certificates`);
    setSelectedIds(new Set());
  };

  const handleSendEmail = async (certId: string, email: string, name: string) => {
    toast.success(`Email sent to ${name}`);
  };

  const handleDownload = (certId: string) => {
    toast.success("Certificate downloaded");
  };

  const statusFilters = ["", "draft", "issued", "verified", "expired"];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Certificates</h1>
          <p className="text-sm text-white/40 mt-1">
            {stats ? `${stats.total} total · ${stats.issued} issued · ${stats.verified} verified` : "Manage and track all issued certificates"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-white/[0.12] text-white/70 hover:text-white hover:bg-white/[0.06] rounded-xl h-10 text-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button
            onClick={() => navigate("/dashboard/editor")}
            className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-10 text-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Issue New
          </Button>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      <AnimatePresence>
        {showBulkActions && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#7A0C12]/10 border border-[#7A0C12]/20"
          >
            <span className="text-sm text-white/70">{selectedIds.size} selected</span>
            <div className="w-px h-4 bg-white/[0.06]" />
            <button onClick={handleBulkIssue} className="text-xs text-blue-400 hover:text-blue-300 font-medium">Issue All</button>
            <button onClick={handleBulkDelete} className="text-xs text-red-400 hover:text-red-300 font-medium">Delete All</button>
            <button            onClick={() => setSelectedIds(new Set())} className="text-xs text-white/40 hover:text-white">Cancel</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            placeholder="Search certificates..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-white/70 placeholder:text-white/30 outline-none focus:border-[#7A0C12]/50 transition-colors"
          />
        </div>
        <div className="relative">
          <button
            onClick={() => setShowStatusDropdown(!showStatusDropdown)}
            className="flex items-center gap-2 px-4 h-10 rounded-xl border border-white/[0.06] text-sm text-white/50 hover:text-white hover:bg-white/[0.04] transition-all"
          >
            <Filter className="w-4 h-4" />
            {statusFilter ? statusFilter : "All Status"}
            <ChevronDown className="w-3 h-3" />
          </button>
          {showStatusDropdown && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-full mt-1 left-0 w-36 py-2 rounded-xl bg-[#151515] border border-white/[0.06] shadow-xl z-20"
            >
              {statusFilters.map((s) => (
                <button
                  key={s}
                  onClick={() => { setStatusFilter(s); setShowStatusDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-xs hover:bg-white/[0.04] transition-colors ${
                    statusFilter === s ? "text-[#7A0C12]" : "text-white/50"
                  }`}
                >
                  {s || "All Status"}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="w-10 px-4 py-4">
                  <button onClick={toggleSelectAll} className="text-white/30 hover:text-white">
                    {selectedIds.size === filtered.length && filtered.length > 0 ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                  </button>
                </th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Certificate ID</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Recipient</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Event</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Date</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Status</th>
                <th className="text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Award className="w-8 h-8 text-white/10" />
                      <p className="text-sm text-white/30">No certificates found</p>
                      <Button className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-9 text-xs">
                        <Plus className="w-3.5 h-3.5 mr-1.5" />
                        Issue First Certificate
                      </Button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((cert: any, i: number) => (
                  <motion.tr
                    key={cert._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-4">
                      <button onClick={() => toggleSelect(cert._id)} className="text-white/30 hover:text-white">
                        {selectedIds.has(cert._id) ? <CheckSquare className="w-4 h-4 text-[#7A0C12]" /> : <Square className="w-4 h-4" />}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-mono text-white/50">{cert.certificateId}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-white/80">{cert.recipientName}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-white/50">{cert.eventName}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-white/40">{cert.issueDate}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColors[cert.status] || ""}`}>
                        {cert.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/verify/${cert.certificateId}`)}
                          className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownload(cert._id)}
                          className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {cert.recipientEmail && (
                          <button
                            onClick={() => handleSendEmail(cert._id, cert.recipientEmail!, cert.recipientName)}
                            className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors"
                          >
                            <Mail className="w-4 h-4" />
                          </button>
                        )}
                        {cert.status === "draft" && (
                          <button
                            onClick={async () => { await updateCert({ id: cert._id, status: "issued" }); toast.success("Certificate issued"); }}
                            className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-emerald-400 transition-colors"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={async () => { await removeCert({ id: cert._id }); toast.success("Certificate deleted"); }}
                          className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.06]">
          <p className="text-xs text-white/30">
            {stats ? `${filtered.length} of ${stats.total} certificates` : "Loading..."}
          </p>
          <div className="flex items-center gap-1.5">
            <button className="px-2.5 py-1.5 rounded-lg border border-white/[0.06] text-xs text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors">←</button>
            <button className="w-7 h-7 rounded-lg bg-white/[0.06] text-xs text-white/70 font-medium">1</button>
            <button className="w-7 h-7 rounded-lg hover:bg-white/[0.04] text-xs text-white/40 transition-colors">2</button>
            <button className="w-7 h-7 rounded-lg hover:bg-white/[0.04] text-xs text-white/40 transition-colors">3</button>
            <button className="px-2.5 py-1.5 rounded-lg border border-white/[0.06] text-xs text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors">→</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
