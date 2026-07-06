import { motion } from "framer-motion";
import { 
  Settings as SettingsIcon, User, Building2, Bell,
  Shield, Palette, Mail, CreditCard, Users,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";

const settingsSections = [
  {
    icon: User,
    title: "Profile",
    description: "Manage your personal information and preferences",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    icon: Building2,
    title: "Organization",
    description: "Update organization details and branding",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    icon: Users,
    title: "Team",
    description: "Manage team members and permissions",
    color: "text-[#7A0C12]",
    bg: "bg-[#7A0C12]/10",
  },
  {
    icon: Bell,
    title: "Notifications",
    description: "Configure email and in-app notifications",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    icon: Palette,
    title: "Branding",
    description: "Customize certificates with your logo and colors",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    icon: Mail,
    title: "Email Templates",
    description: "Customize email templates for certificate delivery",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
  {
    icon: Shield,
    title: "Security",
    description: "Manage security settings and authentication",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
  },
  {
    icon: CreditCard,
    title: "Billing",
    description: "View invoices, update payment method, and plan",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
];

export default function Settings() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-sm text-white/40 mt-1">Manage your account and preferences</p>
      </div>

      {/* Settings Grid */}
      <div className="grid sm:grid-cols-2 gap-4">
        {settingsSections.map((section, i) => {
          const Icon = section.icon;
          return (
            <motion.button
              key={section.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              className="group flex items-start gap-4 p-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-200 text-left"
            >
              <div className={`w-10 h-10 rounded-xl ${section.bg} flex items-center justify-center ${section.color} shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-white group-hover:text-[#7A0C12] transition-colors">
                  {section.title}
                </h3>
                <p className="text-xs text-white/40 mt-0.5">{section.description}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0 mt-1" />
            </motion.button>
          );
        })}
      </div>

      {/* Danger Zone */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="rounded-2xl border border-red-500/20 bg-red-500/[0.02] p-6 lg:p-8"
      >
        <h3 className="text-base font-semibold text-red-400 mb-2">Danger Zone</h3>
        <p className="text-sm text-white/40 mb-4">Irreversible actions that cannot be undone.</p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-xl h-10 text-sm">
            Delete Organization
          </Button>
          <Button variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-xl h-10 text-sm">
            Export All Data
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
