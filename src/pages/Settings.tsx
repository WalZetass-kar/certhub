import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Settings as SettingsIcon, User, Building2, Bell,
  Shield, Palette, Mail, CreditCard, Users,
  ChevronRight, Loader2, Check, Plus, X,
  Edit3, Trash2, LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useNavigate } from "react-router";
import { toast } from "sonner";

export default function Settings() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const orgId = user?.organizationId;
  const org = useQuery(api.organizations.get, orgId ? { id: orgId as any } : "skip");
  const teamMembers = useQuery(api.teams.list, orgId ? { organizationId: orgId as any } : "skip");

  const updateOrg = useMutation(api.organizations.update);
  const inviteMember = useMutation(api.teams.invite);
  const removeTeamMember = useMutation(api.teams.remove);

  const handleUpdateOrg = async (field: string, value: string) => {
    if (!orgId) return;
    await updateOrg({ id: orgId as any, [field]: value });
    toast.success("Organization updated");
  };

  const handleInvite = async () => {
    if (!orgId) return;
    const email = prompt("Enter email address to invite:");
    if (!email) return;
    const role = prompt("Enter role (admin/editor/viewer):") || "editor";
    await inviteMember({ organizationId: orgId as any, email, role: role as any });
    toast.success(`Invitation sent to ${email}`);
  };

  const handleRemoveMember = async (teamId: string) => {
    await removeTeamMember({ teamId: teamId as any });
    toast.success("Team member removed");
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const sections = [
    {
      id: "organization",
      icon: Building2,
      title: "Organization",
      description: "Update organization details and branding",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
    {
      id: "team",
      icon: Users,
      title: "Team",
      description: "Manage team members and permissions",
      color: "text-[#7A0C12]",
      bg: "bg-[#7A0C12]/10",
    },
    {
      id: "profile",
      icon: User,
      title: "Profile",
      description: "Manage your personal information",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      id: "billing",
      icon: CreditCard,
      title: `Billing · ${org?.plan || "Free"}`,
      description: "View plan, invoices, and payment methods",
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-sm text-white/40 mt-1">Manage your account and organization</p>
      </div>

      {activeSection ? (
        /* Detail View */
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => setActiveSection(null)}
            className="flex items-center gap-2 text-xs text-white/40 hover:text-white mb-6 transition-colors"
          >
            ← Back to settings
          </button>

          {activeSection === "organization" && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-lg font-semibold text-white">Organization Settings</h2>
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-5">
                {[
                  { label: "Organization Name", key: "name", value: org?.name || "" },
                  { label: "Slug", key: "slug", value: org?.slug || "" },
                  { label: "Email", key: "email", value: org?.email || "" },
                  { label: "Website", key: "website", value: org?.website || "" },
                  { label: "Address", key: "address", value: org?.address || "" },
                  { label: "Contact Person", key: "contactPerson", value: org?.contactPerson || "" },
                ].map((field) => (
                  <div key={field.key} className="flex items-center justify-between py-2">
                    <div>
                      <label className="text-xs font-medium text-white/60">{field.label}</label>
                      <p className="text-sm text-white/30 mt-0.5">{field.value || "Not set"}</p>
                    </div>
                    <button
                      onClick={() => {
                        const newValue = prompt(`${field.label}:`, field.value);
                        if (newValue !== null) handleUpdateOrg(field.key, newValue);
                      }}
                      className="text-xs text-white/30 hover:text-white p-2 rounded-lg hover:bg-white/[0.04] transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === "team" && (
            <div className="space-y-6 max-w-2xl">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Team Members</h2>
                <Button onClick={handleInvite} className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-9 text-xs">
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Invite Member
                </Button>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
                {(!teamMembers || teamMembers.length === 0) ? (
                  <div className="text-center py-12">
                    <Users className="w-8 h-8 text-white/10 mx-auto mb-3" />
                    <p className="text-sm text-white/30">No team members yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.04]">
                    {teamMembers.map((member: any) => (
                      <div key={member._id} className="flex items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#7A0C12]/10 flex items-center justify-center text-xs font-medium text-[#7A0C12]">
                            {member.user?.name?.[0] || member.invitedEmail?.[0] || "?"}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white/80">{member.user?.name || member.invitedEmail || "Pending"}</p>
                            <p className="text-xs text-white/30">{member.role} · {member.status}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveMember(member._id)}
                          className="p-2 rounded-lg hover:bg-white/[0.04] text-white/30 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === "profile" && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-lg font-semibold text-white">Profile Settings</h2>
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 space-y-5">
                {[
                  { label: "Name", value: user?.name || "User" },
                  { label: "Email", value: user?.email || "Not set" },
                  { label: "Role", value: user?.role || "member" },
                ].map((field) => (
                  <div key={field.label} className="flex items-center justify-between py-2">
                    <div>
                      <label className="text-xs font-medium text-white/60">{field.label}</label>
                      <p className="text-sm text-white/70 mt-0.5">{field.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <Button
                  onClick={handleSignOut}
                  variant="outline"
                  className="border-red-500/20 text-red-400 hover:bg-red-500/10 rounded-xl h-10 text-sm"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </div>
          )}

          {activeSection === "billing" && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-lg font-semibold text-white">Billing & Plan</h2>
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-white/80">Current Plan</p>
                    <p className="text-xs text-white/40 mt-0.5">{org?.plan || "Free"} plan</p>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#7A0C12]/10 text-[#7A0C12] font-medium capitalize">
                    {org?.plan || "free"}
                  </span>
                </div>
                <Button
                  className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-9 text-xs"
                  onClick={() => navigate("/#pricing")}
                >
                  Upgrade Plan
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      ) : (
        /* Settings Grid */
        <>
          <div className="grid sm:grid-cols-2 gap-4">
            {sections.map((section, i) => {
              const Icon = section.icon;
              return (
                <motion.button
                  key={section.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.04 }}
                  onClick={() => setActiveSection(section.id)}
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
        </>
      )}
    </div>
  );
}
