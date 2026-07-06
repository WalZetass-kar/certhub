import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Users, Search, Plus, Download, Upload,
  Mail, Edit, Trash2,
  ChevronDown, CheckSquare, Square, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PromptDialog } from "@/components/PromptDialog";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";

export default function Participants() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editParticipant, setEditParticipant] = useState<{ id: string; name: string } | null>(null);

  const orgId = user?.organizationId;
  const participants = useQuery(api.participants.list,
    orgId ? { organizationId: orgId as any, search: search || undefined } : "skip"
  );
  const stats = useQuery(api.participants.stats,
    orgId ? { organizationId: orgId as any } : "skip"
  );

  const createParticipant = useMutation(api.participants.create);
  const updateParticipant = useMutation(api.participants.update);
  const bulkCreate = useMutation(api.participants.bulkCreate);
  const removeParticipant = useMutation(api.participants.remove);
  const bulkRemove = useMutation(api.participants.bulkRemove);

  const filtered = participants || [];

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
      setSelectedIds(new Set(filtered.map((p: any) => p._id)));
    }
  };

  const handleCSVImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !orgId) return;

    try {
      const text = await file.text();
      const lines = text.split("\n").filter(Boolean);
      const data = lines.slice(1).map(line => {
        const [name, email] = line.split(",").map((s: string) => s.trim());
        return { name, email, organizationId: orgId as any };
      });

      await bulkCreate({ participants: data });
      toast.success(`Imported ${data.length} participants`);
    } catch (error) {
      toast.error("Failed to import CSV. Make sure it has name,email columns.");
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleExport = () => {
    if (!filtered.length) return;
    const csv = "name,email\n" + filtered.map((p: any) => `${p.name},${p.email}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "certhub-participants.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported participants");
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    await bulkRemove({ ids: ids as any });
    toast.success(`Deleted ${ids.length} participants`);
    setSelectedIds(new Set());
  };

  const handleAddParticipant = async (values: Record<string, string>) => {
    if (!orgId) return;
    await createParticipant({ name: values.name, email: values.email, organizationId: orgId as any });
    toast.success(`${values.name} added as participant`);
  };

  const handleEditParticipant = async (values: Record<string, string>) => {
    if (!editParticipant) return;
    await updateParticipant({ id: editParticipant.id as any, name: values.name });
    toast.success("Updated");
    setEditParticipant(null);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">Participants</h1>
          <p className="text-sm text-foreground/40 mt-1">
            {stats ? `${stats.total} total · ${stats.withCertificates} have certificates` : "Manage certificate recipients"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleCSVImport}
            className="hidden"
          />
          <Button
            variant="outline"
            className="border-border text-foreground/70 hover:text-foreground hover:bg-muted rounded-xl h-10 text-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-4 h-4 mr-2" />
            Import CSV
          </Button>
          <Button
            variant="outline"
            className="border-border text-foreground/70 hover:text-foreground hover:bg-muted rounded-xl h-10 text-sm"
            onClick={handleExport}
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button
            onClick={() => setShowAddDialog(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-10 text-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Participant
          </Button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIds.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 border border-primary/20"
        >
          <span className="text-sm text-foreground/70">{selectedIds.size} selected</span>
          <div className="w-px h-4 bg-border" />
          <button onClick={handleBulkDelete} className="text-xs text-red-400 hover:text-red-300 font-medium">Delete All</button>
          <button onClick={() => setSelectedIds(new Set())} className="text-xs text-foreground/30 hover:text-foreground">Cancel</button>
        </motion.div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
          <input
            type="text"
            placeholder="Search participants..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-muted border border-border text-sm text-foreground/70 placeholder:text-foreground/30 outline-none focus:border-primary/50 transition-colors"
          />
        </div>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="w-10 px-4 py-4">
                  <button onClick={toggleSelectAll} className="text-foreground/30 hover:text-foreground">
                    {selectedIds.size === filtered.length && filtered.length > 0
                      ? <CheckSquare className="w-4 h-4 text-primary" />
                      : <Square className="w-4 h-4" />}
                  </button>
                </th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-foreground/30 px-6 py-4">Name</th>
                <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-foreground/30 px-6 py-4">Email</th>
                <th className="text-center text-[10px] font-semibold uppercase tracking-[0.1em] text-foreground/30 px-6 py-4">Certificates</th>
                <th className="text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-foreground/30 px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Users className="w-8 h-8 text-foreground/10" />
                      <p className="text-sm text-foreground/30">No participants found</p>
                      <p className="text-xs text-foreground/20">Import a CSV or add participants manually</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((p: any, i: number) => (
                  <motion.tr
                    key={p._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b border-border/50 last:border-0 hover:bg-muted transition-colors"
                  >
                    <td className="px-4 py-4">
                      <button onClick={() => toggleSelect(p._id)} className="text-foreground/30 hover:text-foreground">
                        {selectedIds.has(p._id)
                          ? <CheckSquare className="w-4 h-4 text-primary" />
                          : <Square className="w-4 h-4" />}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                          {p.name.split(" ").map((n: string) => n[0]).join("")}
                        </div>
                        <span className="text-sm text-foreground/80">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-foreground/50">{p.email}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm text-foreground/70">{p.certificateCount || 0}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setEditParticipant({ id: p._id, name: p.name })}
                          className="p-1.5 rounded-lg hover:bg-muted text-foreground/30 hover:text-foreground transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={async () => { await removeParticipant({ id: p._id }); toast.success("Removed"); }}
                          className="p-1.5 rounded-lg hover:bg-muted text-foreground/30 hover:text-red-400 transition-colors"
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
        <div className="flex items-center justify-between px-6 py-4 border-t border-border">
          <p className="text-xs text-foreground/30">
            {stats ? `Showing ${filtered.length} of ${stats.total} participants` : "Loading..."}
          </p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-lg border border-border text-xs text-foreground/40 hover:text-foreground hover:bg-muted transition-colors">Previous</button>
            <button className="px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-xs text-primary">1</button>
            <button className="px-3 py-1.5 rounded-lg border border-border text-xs text-foreground/40 hover:text-foreground hover:bg-muted transition-colors">Next</button>
          </div>
        </div>
      </motion.div>

      {/* Add Participant Dialog */}
      <PromptDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        title="Add Participant"
        description="Enter the participant's details"
        fields={[
          { key: "name", label: "Name", placeholder: "John Doe" },
          { key: "email", label: "Email", placeholder: "john@example.com", type: "email" },
        ]}
        onConfirm={handleAddParticipant}
        confirmLabel="Add"
      />

      {/* Edit Participant Dialog */}
      <PromptDialog
        open={!!editParticipant}
        onOpenChange={(open) => { if (!open) setEditParticipant(null); }}
        title="Edit Participant"
        description="Update the participant's name"
        fields={[
          { key: "name", label: "Name", defaultValue: editParticipant?.name },
        ]}
        onConfirm={handleEditParticipant}
        confirmLabel="Save"
      />
    </div>
  );
}
