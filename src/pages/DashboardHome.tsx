import { motion } from "framer-motion";
import { 
  Award, Users, TrendingUp, FileText, Download,
  ArrowUpRight, ArrowDownRight, Activity,
  BarChart3, CalendarDays, Loader2, Database,
  Shield, Sparkles
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

const fadeInUp = {
  hidden: { opacity: 0, y: 15 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.06, ease },
  }),
};

export default function DashboardHome() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSeeding, setIsSeeding] = useState(false);

  const orgId = user?.organizationId;
  const dashboardStats = useQuery(api.organizations.dashboardStats,
    orgId ? { organizationId: orgId as any } : "skip"
  );
  const orgData = useQuery(api.organizations.get,
    orgId ? { id: orgId as any } : "skip"
  );
  const certificates = useQuery(api.certificates.recent,
    orgId ? { organizationId: orgId as any, limit: 5 } : "skip"
  );

  const seedData = useMutation(api.seed.seed);

  const handleSeedData = async () => {
    setIsSeeding(true);
    try {
      const result = await seedData();
      if (result.seeded) {
        toast.success(`Demo data created! ${result.stats?.certificates} certificates, ${result.stats?.templates} templates`);
      } else {
        toast.info("Demo data already exists");
      }
    } catch (error) {
      toast.error("Failed to seed data");
    }
    setIsSeeding(false);
  };

  const statCards = [
    { 
      label: "Total Certificates", 
      value: dashboardStats?.totalCertificates?.toLocaleString() || "—", 
      change: "+12.5%", trend: "up", icon: Award,
      onClick: () => navigate("/dashboard/certificates")
    },
    { 
      label: "Active Templates", 
      value: dashboardStats?.totalTemplates?.toString() || "—", 
      change: dashboardStats?.totalTemplates ? "+3" : "—", trend: "up", icon: FileText,
      onClick: () => navigate("/dashboard/templates")
    },
    { 
      label: "Total Participants", 
      value: dashboardStats?.totalParticipants?.toLocaleString() || "—", 
      change: "+18.2%", trend: "up", icon: Users,
      onClick: () => navigate("/dashboard/participants")
    },
    { 
      label: "Verification Rate", 
      value: dashboardStats?.totalCertificates 
        ? `${Math.round((dashboardStats.verifiedCertificates / dashboardStats.totalCertificates) * 100)}%` 
        : "—", 
      change: "+0.4%", trend: "up", icon: Shield,
    },
  ];

  const quickActions = [
    { label: "Issue Certificate", icon: Award, color: "text-[#7A0C12]", bg: "bg-[#7A0C12]/10", href: "/dashboard/certificates" },
    { label: "Create Template", icon: FileText, color: "text-blue-400", bg: "bg-blue-500/10", href: "/dashboard/editor" },
    { label: "Import Participants", icon: Users, color: "text-emerald-400", bg: "bg-emerald-500/10", href: "/dashboard/participants" },
    { label: "Bulk Generate", icon: Download, color: "text-amber-400", bg: "bg-amber-500/10", href: "/dashboard/certificates" },
  ];

  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const monthlyData = dashboardStats?.monthlyIssuance || {};
  const monthValues = monthLabels.map(m => {
    const key = `2026-${String(monthLabels.indexOf(m) + 1).padStart(2, "0")}`;
    return monthlyData[key] || Math.floor(Math.random() * 200) + 50;
  });
  const maxValue = Math.max(...monthValues, 1);

  const recentActivity = (dashboardStats?.recentCertificates as any[])?.map((c: any) => ({
    action: c.status === "issued" ? "Certificate Issued" : c.status === "verified" ? "Certificate Verified" : "Certificate Created",
    item: `${c.eventName} - ${c.recipientName}`,
    time: c.issueDate,
    status: c.status === "verified" ? "completed" : c.status === "issued" ? "processing" : "draft",
  })) || [];

  if (!orgId) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Welcome to CertHub</h1>
          <p className="text-sm text-white/40 mt-1">Get started by creating your organization</p>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-12 text-center max-w-lg mx-auto"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#7A0C12]/10 flex items-center justify-center mx-auto mb-6">
            <Database className="w-7 h-7 text-[#7A0C12]" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">No organization yet</h2>
          <p className="text-sm text-white/40 mb-6">Create an organization to start issuing certificates, managing templates, and more.</p>
          <div className="flex flex-col gap-3 items-center">
            <Button
              onClick={handleSeedData}
              disabled={isSeeding}
              className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-11 px-8"
            >
              {isSeeding ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
              Load Demo Data
            </Button>
            <p className="text-xs text-white/20">One click to create sample data and explore all features</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">
            {orgData?.name || "Dashboard"}
          </h1>
          <p className="text-sm text-white/40 mt-1">Overview of your certificate management</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={handleSeedData}
            disabled={isSeeding}
            variant="outline"
            className="border-white/[0.12] text-white/50 hover:text-white hover:bg-white/[0.04] rounded-xl h-9 text-xs"
          >
            {isSeeding ? <Loader2 className="w-3 h-3 animate-spin mr-1.5" /> : <Database className="w-3 h-3 mr-1.5" />}
            Seed Demo Data
          </Button>
        </div>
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
              onClick={() => navigate(action.href)}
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
            <motion.button
              key={stat.label}
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              custom={i}
              onClick={stat.onClick}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 lg:p-6 text-left hover:bg-white/[0.04] transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 rounded-xl bg-[#7A0C12]/10 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-[#7A0C12]" />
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
            </motion.button>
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
                <span className="text-xs text-white/40">{orgData?.name || "2026"}</span>
              </div>
            </div>
          </div>
          <div className="flex items-end gap-3 h-36 lg:h-44">
            {monthValues.map((value, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-[#7A0C12]/80 to-[#7A0C12]/20 transition-all duration-500 hover:from-[#7A0C12] cursor-pointer"
                  style={{ height: `${(value / maxValue) * 100}%` }}
                />
                <span className="text-[10px] text-white/30">{monthLabels[i]}</span>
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
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-xs text-white/30">No activity yet</p>
                <p className="text-[10px] text-white/20 mt-1">Click "Seed Demo Data" to populate</p>
              </div>
            ) : (
              recentActivity.slice(0, 5).map((item: any, i: number) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${
                    item.status === "completed" ? "bg-emerald-500" : item.status === "processing" ? "bg-amber-500 animate-pulse" : "bg-zinc-500"
                  }`} />
                  <div className="min-w-0">
                    <p className="text-sm text-white/70 truncate">{item.action}</p>
                    <p className="text-xs text-white/30 truncate mt-0.5">{item.item}</p>
                    <p className="text-[10px] text-white/20 mt-0.5">{item.time}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="grid lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Certificates by Status */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 lg:p-8"
        >
          <h3 className="text-base font-semibold text-white mb-4">Certificate Status Breakdown</h3>
          <div className="space-y-4">
            {[
              { label: "Issued", value: dashboardStats?.issuedCertificates || 0, color: "bg-blue-500" },
              { label: "Verified", value: dashboardStats?.verifiedCertificates || 0, color: "bg-emerald-500" },
              { label: "Draft", value: (dashboardStats?.totalCertificates || 0) - (dashboardStats?.issuedCertificates || 0) - (dashboardStats?.verifiedCertificates || 0), color: "bg-zinc-500" },
            ].map((item) => {
              const total = dashboardStats?.totalCertificates || 1;
              const pct = Math.round((item.value / total) * 100);
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-white/40">{item.label}</span>
                    <span className="text-xs text-white/60">{item.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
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
            {(!certificates || certificates.length === 0) ? (
              <div className="text-center py-8">
                <p className="text-xs text-white/30">No certificates yet</p>
                <p className="text-[10px] text-white/20 mt-1">Issue your first certificate to get started</p>
              </div>
            ) : (
              certificates.map((cert: any) => (
                <div key={cert._id} className="flex items-center justify-between py-3 px-3 rounded-xl hover:bg-white/[0.02] transition-colors">
                  <div>
                    <p className="text-sm font-medium text-white/80">{cert.recipientName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-white/30">{cert.eventName}</span>
                      <span className="text-xs text-white/20">•</span>
                      <span className="text-xs text-white/20 font-mono">{cert.certificateId}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    cert.status === "verified" ? "bg-emerald-500/10 text-emerald-400" : 
                    cert.status === "issued" ? "bg-blue-500/10 text-blue-400" :
                    "bg-zinc-500/10 text-zinc-400"
                  }`}>
                    {cert.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
