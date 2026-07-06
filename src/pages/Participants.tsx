import { useState } from "react";
import { motion } from "framer-motion";
import {
  Users, Search, Plus, Download, Upload,
  MoreHorizontal, Mail, Edit, Trash2,
  ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";

const participants = [
  { name: "Alex Johnson", email: "alex@example.com", organization: "Tech Academy", certificates: 3, status: "active" },
  { name: "Sarah Chen", email: "sarah@example.com", organization: "Data Institute", certificates: 2, status: "active" },
  { name: "Marcus Rivera", email: "marcus@example.com", organization: "Business School", certificates: 1, status: "active" },
  { name: "Emily Watson", email: "emily@example.com", organization: "Design College", certificates: 4, status: "inactive" },
  { name: "James Kim", email: "james@example.com", organization: "Engineering Dept", certificates: 2, status: "active" },
  { name: "Lisa Park", email: "lisa@example.com", organization: "Tech Academy", certificates: 1, status: "active" },
  { name: "David Brown", email: "david@example.com", organization: "Training Center", certificates: 0, status: "inactive" },
];

export default function Participants() {
  const [search, setSearch] = useState("");

  const filtered = participants.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.email.toLowerCase().includes(search.toLowerCase()) ||
    p.organization.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Participants</h1>
          <p className="text-sm text-white/40 mt-1">Manage certificate recipients</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-white/[0.12] text-white/70 hover:text-white hover:bg-white/[0.06] rounded-xl h-10 text-sm"
          >
            <Upload className="w-4 h-4 mr-2" />
            Import CSV
          </Button>
          <Button
            variant="outline"
            className="border-white/[0.12] text-white/70 hover:text-white hover:bg-white/[0.06] rounded-xl h-10 text-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-10 text-sm">
            <Plus className="w-4 h-4 mr-2" />
            Add Participant
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            placeholder="Search participants..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-white/70 placeholder:text-white/30 outline-none focus:border-[#7A0C12]/50 transition-colors"
          />
        </div>
        <button className="flex items-center gap-2 px-4 h-10 rounded-xl border border-white/[0.06] text-sm text-white/50 hover:text-white hover:bg-white/[0.04] transition-all">
          All Organizations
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
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Name</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Email</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Organization</th>
                <th className="text-center text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Certificates</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Status</th>
                <th className="text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <motion.tr
                  key={p.email}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#7A0C12]/10 flex items-center justify-center text-xs font-medium text-[#7A0C12]">
                        {p.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <span className="text-sm text-white/80">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-white/50">{p.email}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-white/50">{p.organization}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-sm text-white/70">{p.certificates}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      p.status === "active" 
                        ? "bg-emerald-500/10 text-emerald-400" 
                        : "bg-zinc-500/10 text-zinc-400"
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors">
                        <Mail className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-red-400 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.06]">
          <p className="text-xs text-white/30">Showing 1-7 of 1,234 participants</p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-lg border border-white/[0.06] text-xs text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors">Previous</button>
            <button className="px-3 py-1.5 rounded-lg bg-[#7A0C12]/10 border border-[#7A0C12]/30 text-xs text-[#7A0C12]">1</button>
            <button className="px-3 py-1.5 rounded-lg border border-white/[0.06] text-xs text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors">2</button>
            <button className="px-3 py-1.5 rounded-lg border border-white/[0.06] text-xs text-white/40 hover:text-white hover:bg-white/[0.04] transition-colors">Next</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
