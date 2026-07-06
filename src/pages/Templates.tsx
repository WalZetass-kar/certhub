import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText, Search, Plus, Star, Grid3X3, List,
  Award, Layout, Sparkles, Image, BookOpen,
  Trash2, Heart, MoreHorizontal, Eye, Download,
  Edit3, Copy, Loader2, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useNavigate } from "react-router";
import { toast } from "sonner";

const categories = ["All", "Academic", "Corporate", "Event", "Training", "Workshop"];

export default function Templates() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const orgId = user?.organizationId;
  const templates = useQuery(api.templates.list,
    orgId ? { organizationId: orgId as any, category: activeCategory === "All" ? undefined : activeCategory, search: search || undefined } : "skip"
  );
  const stats = useQuery(api.templates.stats,
    orgId ? { organizationId: orgId as any } : "skip"
  );

  const toggleFav = useMutation(api.templates.toggleFavorite);
  const removeTemplate = useMutation(api.templates.remove);

  const filtered = templates || [];

  const handleOpenEditor = (templateId?: string) => {
    if (templateId) {
      navigate(`/dashboard/editor?template=${templateId}`);
    } else {
      navigate("/dashboard/editor");
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Templates</h1>
          <p className="text-sm text-white/40 mt-1">
            {stats ? `${stats.total} templates · ${stats.premium} premium · ${stats.categories.length} categories` : "Browse and manage certificate templates"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-white/[0.12] text-white/70 hover:text-white hover:bg-white/[0.06] rounded-xl h-10 text-sm"
          >
            <Image className="w-4 h-4 mr-2" />
            Upload
          </Button>
          <Button
            onClick={() => handleOpenEditor()}
            className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-10 text-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Template
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                activeCategory === cat
                  ? "bg-[#7A0C12]/10 text-[#7A0C12] border border-[#7A0C12]/20"
                  : "text-white/40 hover:text-white hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
            <input
              type="text"
              placeholder="Search templates..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-44 h-9 pl-9 pr-3 rounded-xl bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 placeholder:text-white/30 outline-none focus:border-[#7A0C12]/50 transition-colors"
            />
          </div>
          <div className="flex items-center gap-1 bg-white/[0.04] rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === "grid" ? "bg-[#7A0C12]/10 text-[#7A0C12]" : "text-white/30 hover:text-white"}`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition-colors ${viewMode === "list" ? "bg-[#7A0C12]/10 text-[#7A0C12]" : "text-white/30 hover:text-white"}`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Template Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-20">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.04] flex items-center justify-center">
            <FileText className="w-7 h-7 text-white/20" />
          </div>
          <p className="text-sm text-white/30">No templates found</p>
          <Button
            onClick={() => handleOpenEditor()}
            className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-9 text-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            Create Your First Template
          </Button>
        </div>
      ) : viewMode === "grid" ? (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {filtered.map((template: any, i: number) => (
            <motion.div
              key={template._id}
              variants={{ hidden: { opacity: 0, y: 15 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }}
              className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden hover:bg-white/[0.04] transition-all duration-300 cursor-pointer"
            >
              <div
                onClick={() => handleOpenEditor(template._id)}
                className="aspect-[1.3/1] bg-gradient-to-br from-[#7A0C12]/10 to-transparent flex items-center justify-center"
              >
                <div className="w-16 h-16 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <FileText className="w-6 h-6 text-white/30" />
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFav({ id: template._id });
                    toast.success(template.isFavorite ? "Removed from favorites" : "Added to favorites");
                  }}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/40 hover:bg-black/60 transition-colors"
                >
                  <Heart className={`w-3.5 h-3.5 ${template.isFavorite ? "text-red-400 fill-red-400" : "text-white/40"}`} />
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">{template.name}</h3>
                  {template.isPremium && (
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-white/30">{template.category}</span>
                  <span className="text-[10px] text-white/30">{template.usageCount} used</span>
                </div>
                <div className="mt-3 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleOpenEditor(template._id)} className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-[#7A0C12]/10 text-[#7A0C12] text-[10px] font-medium hover:bg-[#7A0C12]/20 transition-colors">
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </button>
                  <button className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors">
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    onClick={async (e) => { e.stopPropagation(); await removeTemplate({ id: template._id }); toast.success("Template deleted"); }}
                    className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-transparent group-hover:ring-[#7A0C12]/20 transition-all duration-300 pointer-events-none" />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        /* List View */
        <motion.div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Name</th>
                  <th className="text-left text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Category</th>
                  <th className="text-center text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Used</th>
                  <th className="text-center text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Premium</th>
                  <th className="text-right text-[10px] font-semibold uppercase tracking-[0.1em] text-white/30 px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((template: any, i: number) => (
                  <motion.tr
                    key={template._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#7A0C12]/10 to-transparent flex items-center justify-center">
                          <FileText className="w-4 h-4 text-[#7A0C12]" />
                        </div>
                        <span className="text-sm text-white/80">{template.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-white/30">{template.category}</span>
                    </td>
                    <td className="px-6 py-4 text-center text-sm text-white/50">{template.usageCount}</td>
                    <td className="px-6 py-4 text-center">
                      {template.isPremium ? <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 inline" /> : <span className="text-white/20">—</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleOpenEditor(template._id)} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-white transition-colors">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button onClick={async () => { await removeTemplate({ id: template._id }); }} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30 hover:text-red-400 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
