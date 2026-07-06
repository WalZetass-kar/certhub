import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText, Search, Plus, Star, Grid3X3, List,
  Award, Layout, Sparkles, Image, BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";

const categories = ["All", "Academic", "Corporate", "Event", "Training", "Workshop"];

const templates = [
  { name: "Professional Certificate", category: "Corporate", usage: 234, premium: false },
  { name: "Academic Achievement", category: "Academic", usage: 189, premium: false },
  { name: "Workshop Completion", category: "Workshop", usage: 156, premium: false },
  { name: "Seminar Participation", category: "Event", usage: 98, premium: true },
  { name: "Training Certificate", category: "Training", usage: 87, premium: false },
  { name: "Graduation Diploma", category: "Academic", usage: 234, premium: true },
  { name: "Corporate Award", category: "Corporate", usage: 67, premium: false },
  { name: "Tech Summit Badge", category: "Event", usage: 45, premium: true },
];

export default function Templates() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = templates.filter(t =>
    (activeCategory === "All" || t.category === activeCategory) &&
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Templates</h1>
          <p className="text-sm text-white/40 mt-1">Browse and manage certificate templates</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-white/[0.12] text-white/70 hover:text-white hover:bg-white/[0.06] rounded-xl h-10 text-sm"
          >
            <Image className="w-4 h-4 mr-2" />
            Upload
          </Button>
          <Button className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-10 text-sm">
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
              placeholder="Search..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-40 h-9 pl-9 pr-3 rounded-xl bg-white/[0.04] border border-white/[0.06] text-xs text-white/70 placeholder:text-white/30 outline-none focus:border-[#7A0C12]/50 transition-colors"
            />
          </div>
          <button className="p-2 rounded-lg text-white/30 hover:text-white hover:bg-white/[0.04] transition-colors">
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button className="p-2 rounded-lg text-white/30 hover:text-white hover:bg-white/[0.04] transition-colors">
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Template Grid */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {filtered.map((template, i) => (
          <motion.div
            key={template.name}
            variants={{
              hidden: { opacity: 0, y: 15 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
            }}
            className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden hover:bg-white/[0.04] transition-all duration-300 cursor-pointer"
          >
            {/* Preview area */}
            <div className="aspect-[1.3/1] bg-gradient-to-br from-[#7A0C12]/10 to-transparent flex items-center justify-center">
              <div className="w-16 h-16 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                <FileText className="w-6 h-6 text-white/30" />
              </div>
            </div>
            {/* Details */}
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">{template.name}</h3>
                {template.premium && (
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-white/30">{template.category}</span>
                <span className="text-[10px] text-white/30">{template.usage} used</span>
              </div>
            </div>
            {/* Hover overlay */}
            <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-transparent group-hover:ring-[#7A0C12]/20 transition-all duration-300 pointer-events-none" />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
