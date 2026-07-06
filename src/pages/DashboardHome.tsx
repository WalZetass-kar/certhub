import { motion } from "framer-motion";
import { 
  Award, Users, TrendingUp, FileText, Download,
  ArrowUpRight, ArrowDownRight, Clock, CheckCircle2,
  BarChart3, CalendarDays, Activity
} from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

const fadeInUp = {
  hidden: { opacity: 0, y: 15 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.06, ease },
  }),
};

const statCards = [
  { label: "Total Certificates", value: "2,847", change: "+12.5%", trend: "up", icon: Award },
  { label: "Active Templates", value: "24", change: "+3", trend: "up", icon: FileText },
  { label: "Total Participants", value: "1,234", change: "+18.2%", trend: "up", icon: Users },
  { label: "Verification Rate", value: "99.8%", change: "+0.4%", trend: "up", icon: TrendingUp },
];

const recentActivity = [
  { action: "Certificate Issued", item: "Workshop Completion - Batch #12", time: "2 minutes ago", status: "completed" },
  { action: "Template Updated", item: "Professional Certificate v2", time: "15 minutes ago", status: "completed" },
  { action: "Bulk Generation", item: "Training Certificates - 45 recipients", time: "1 hour ago", status: "processing" },
  { action: "Certificate Verified", item: "CID-A8F3-4B2C", time: "3 hours ago", status: "completed" },
  { action: "Email Sent", item: "Seminar Certificates batch", time: "5 hours ago", status: "completed" },
  { action: "Template Created", item: "Modern Academic Template", time: "1 day ago", status: "completed" },
];

const quickActions = [
  { label: "Issue Certificate", icon: Award, color: "text-[#7A0C12]", bg: "bg-[#7A0C12]/10" },
  { label: "Create Template", icon: FileText, color: "text-blue-400", bg: "bg-blue-500/10" },
  { label: "Import Participants", icon: Users, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { label: "Bulk Generate", icon: Download, color: "text-amber-400", bg: "bg-amber-500/10" },
];

const monthData = [
  { label: "Jan", value: 120 },
  { label: "Feb", value: 180 },
  { label: "Mar", value: 150 },
  { label: "Apr", value: 220 },
  { label: "May", value: 280 },
  { label: "Jun", value: 340 },
];

export default function DashboardHome() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Dashboard</h1>
        <p className="text-sm text-white/40 mt-1">Overview of your certificate management</p>
      </div>

      {/* Quick Actions */}
      <motion.div
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
        initial="hidden"
        animate="visible"
        className="flex flex-wrap gap-3"
      >
        {quickActions.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.button
              key={action.label}
              variants={fadeInUp}
              custom={i}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-white/[0.06] hover:bg-white/[0.04] transition-all duration-200 group"
            >
              <div className={`w-8 h-8 rounded-lg ${action.bg} flex items-center justify-center ${action.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-white/70 group-hover:text-white transition-colors">{action.label}</span>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              custom={i}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 lg:p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 rounded-xl bg-[#7A0C12]/10 flex items-center justify-center">
                  <Icon className="w-4.5 h-4.5 text-[#7A0C12]" />
                </div>
                <div className={`flex items-center gap-0.5 text-xs font-medium ${
                  stat.trend === "up" ? "text-emerald-400" : "text-red-400"
                }`}>
                  {stat.trend === "up" ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {stat.change}
                </div>
              </div>
              <div className="text-2xl lg:text-3xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-xs text-white/40">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 lg:p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-semibold text-white">Certificate Issuance</h3>
              <p className="text-xs text-white/40 mt-0.5">Monthly overview</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-[#7A0C12]" />
                <span className="text-xs text-white/40">2026</span>
              </div>
            </div>
          </div>
          <div className="flex items-end gap-3 h-36 lg:h-44">
            {monthData.map((month) => (
              <div key={month.label} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-[#7A0C12]/80 to-[#7A0C12]/20 transition-all duration-500 hover:from-[#7A0C12] cursor-pointer"
                  style={{ height: `${(month.value / 340) * 100}%` }}
                />
                <span className="text-[10px] text-white/30">{month.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 lg:p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-white">Recent Activity</h3>
            <Activity className="w-4 h-4 text-white/30" />
          </div>
          <div className="space-y-4">
            {recentActivity.slice(0, 5).map((item, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${
                  item.status === "completed" ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                }`} />
                <div className="min-w-0">
                  <p className="text-sm text-white/70 truncate">{item.action}</p>
                  <p className="text-xs text-white/30 truncate mt-0.5">{item.item}</p>
                  <p className="text-[10px] text-white/20 mt-0.5">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="grid lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Upcoming */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 lg:p-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white">Upcoming Events</h3>
            <CalendarDays className="w-4 h-4 text-white/30" />
          </div>
          <div className="space-y-3">
            {[
              { title: "Graduation Certificates", date: "Aug 15, 2026", count: 240, status: "draft" },
              { title: "Workshop Series #3", date: "Aug 22, 2026", count: 45, status: "pending" },
              { title: "Corporate Training", date: "Sep 1, 2026", count: 120, status: "draft" },
            ].map((event) => (
              <div key={event.title} className="flex items-center justify-between py-3 px-3 rounded-xl hover:bg-white/[0.02] transition-colors">
                <div>
                  <p className="text-sm font-medium text-white/80">{event.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-white/30">{event.date}</span>
                    <span className="text-xs text-white/20">•</span>
                    <span className="text-xs text-white/30">{event.count} certificates</span>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  event.status === "draft" ? "bg-zinc-500/10 text-zinc-400" : "bg-amber-500/10 text-amber-400"
                }`}>
                  {event.status}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Certificates */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 lg:p-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white">Recent Certificates</h3>
            <Award className="w-4 h-4 text-white/30" />
          </div>
          <div className="space-y-3">
            {[
              { name: "Alex Johnson", event: "Web Development Workshop", id: "CID-A8F3", status: "issued" },
              { name: "Sarah Chen", event: "Data Science Seminar", id: "CID-B2D1", status: "verified" },
              { name: "Marcus Rivera", event: "Leadership Training", id: "CID-C7E4", status: "issued" },
            ].map((cert) => (
              <div key={cert.id} className="flex items-center justify-between py-3 px-3 rounded-xl hover:bg-white/[0.02] transition-colors">
                <div>
                  <p className="text-sm font-medium text-white/80">{cert.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-white/30">{cert.event}</span>
                    <span className="text-xs text-white/20">•</span>
                    <span className="text-xs text-white/20 font-mono">{cert.id}</span>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  cert.status === "verified" ? "bg-emerald-500/10 text-emerald-400" : "bg-blue-500/10 text-blue-400"
                }`}>
                  {cert.status}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
