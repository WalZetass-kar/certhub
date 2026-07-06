import { useState } from "react";
import { motion } from "framer-motion";
import {
  Award, Search, Filter, Download, Eye, MoreHorizontal,
  Plus, ChevronDown, CheckCircle2, Clock, XCircle,
  Mail, FileDown, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";

const certificates = [
  { id: "CID-A8F3-4B2C", recipient: "Alex Johnson", event: "Web Development Workshop", date: "Jun 15, 2026", status: "verified" },
  { id: "CID-B2D1-7E3F", recipient: "Sarah Chen", event: "Data Science Seminar", date: "Jun 14, 2026", status: "issued" },
  { id: "CID-C7E4-1A5B", recipient: "Marcus Rivera", event: "Leadership Training", date: "Jun 12, 2026", status: "issued" },
  { id: "CID-D4F2-8C6A", recipient: "Emily Watson", event: "Tech Summit 2026", date: "Jun 10, 2026", status: "verified" },
  { id: "CID-E5G3-9D7B", recipient: "James Kim", event: "Design Workshop", date: "Jun 8, 2026", status: "expired" },
  { id: "CID-F6H4-0E8C", recipient: "Lisa Park", event: "Python Bootcamp", date: "Jun 5, 2026", status: "verified" },
  { id: "CID-G7I5-1F9D", recipient: "David Brown", event: "Project Management", date: "Jun 3, 2026", status: "issued" },
  { id: "CID-H8J6-2G0E", recipient: "Anna Martinez", event: "Cloud Computing", date: "Jun 1, 2026", status: "verified" },
];

const statusColors: Record<string, string> = {
  verified: "bg-emerald-500/10 text-emerald-400",
  issued: "bg-blue-500/10 text-blue-400",
  expired: "bg-red-500/10 text-red-400",
};

export default function Certificates() {
  const [search, setSearch] = useState("");

  const filtered = certificates.filter(c =>
    c.recipient.toLowerCase().includes(search.toLowerCase()) ||
    c.id.toLowerCase().includes(search.toLowerCase()) ||
    c.event.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Certificates</h1>
          <p className="text-sm text-white/40 mt-1">Manage and track all issued certificates</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-white/[0.12] text-white/70 hover:text-white hover:bg-white/[0.06] rounded-xl h-10 text-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-10 text-sm">
            <Plus className="w-4 h-4 mr-2" />
            Issue New
          </Button>
        </div>
      </div>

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
        <button className="flex items-center gap-2 px-4 h-10 rounded-xl border border-white/[0.06] text-sm text-white/50 hover:text-white hover:bg-white/[0.04] transition-all">
          <Filter className="w-4 h-4" />
          Filter
          <ChevronDown className="w-3 h-3" />
        </button>
        <button className="flex items-center gap-2 px-4 h-10 rounded-xl border border-white/[0.06] text-sm text-white/50 hover:text-white hover:bg-white/[0.04] transition-all">
          All Status
          <ChevronDown className="w-3 h-3" />
        </button>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Certificate ID</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Recipient</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Event</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Date</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Status</th>
                <th className="text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cert, i) => (
                <motion.tr
                  key={cert.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-4">
                    <span className="text-xs font-mono text-white/50">{cert.id}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-white/80">{cert.recipient}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-white/50">{cert.event}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-white/40">{cert.date}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColors[cert.status]}`}>
                      {cert.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors">
                        <Mail className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.06]">
          <p className="text-xs text-white/30">Showing 1-8 of 2,847 certificates</p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-lg border border-white/[0.06] text-xs text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors">Previous</button>
            <button className="px-3 py-1.5 rounded-lg bg-[#7A0C12]/10 border border-[#7A0C12]/30 text-xs text-[#7A0C12]">1</button>
            <button className="px-3 py-1.5 rounded-lg border border-white/[0.06] text-xs text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors">2</button>
            <button className="px-3 py-1.5 rounded-lg border border-white/[0.06] text-xs text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors">3</button>
            <button className="px-3 py-1.5 rounded-lg border border-white/[0.06] text-xs text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors">Next</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
