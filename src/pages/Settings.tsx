import { useState } from "react";
import { motion } from "framer-motion";
import { 
  User, Building2, CreditCard, Users,
  ChevronRight, Plus,
  Edit3, Trash2, LogOut
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PromptDialog } from "@/components/PromptDialog";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useNavigate } from "react-router";
import { toast } from "sonner";

export default function Settings() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [editOrgField, setEditOrgField] = useState<{ key: string; label: string; value: string } | null>(null);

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

  const handleInvite = async (values: Record<string, string>) => {
    if (!orgId) return;
    await inviteMember({ organizationId: orgId as any, email: values.email, role: (values.role || "editor") as any });
    toast.success(`Invitation sent to ${values.email}`);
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
    { id: "organization", icon: Building2, title: "Organization", description: "Update organization details and branding" },
    { id: "team", icon: Users, title: "Team", description: "Manage team members and permissions" },
    { id: "profile", icon: User, title: "Profile", description: "Manage your personal information" },
    { id: "billing", icon: CreditCard, title: `Billing · ${org?.plan || "Free"}`, description: "View plan, invoices, and payment methods" },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">Settings</h1>
        <p className="text-sm text-foreground/40 mt-1">Manage your account and organization</p>
      </div>

      {activeSection ? (
        /* Detail View */
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => setActiveSection(null)}
            className="flex items-center gap-2 text-xs text-foreground/40 hover:text-foreground mb-6 transition-colors"
          >
            ← Back to settings
          </button>

          {activeSection === "organization" && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-lg font-semibold text-foreground">Organization Settings</h2>
              <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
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
                      <label className="text-xs font-medium text-foreground/60">{field.label}</label>
                      <p className="text-sm text-foreground/30 mt-0.5">{field.value || "Not set"}</p>
                    </div>
                    <button
                      onClick={() => setEditOrgField({ key: field.key, label: field.label, value: field.value })}
                      className="text-xs text-foreground/30 hover:text-foreground p-2 rounded-lg hover:bg-muted transition-colors"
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
                <h2 className="text-lg font-semibold text-foreground">Team Members</h2>
                <Button onClick={() => setShowInviteDialog(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-9 text-xs">
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Invite Member
                </Button>
              </div>
              <div className="rounded-2xl border border-border bg-card overflow-hidden">
                {(!teamMembers || teamMembers.length === 0) ? (
                  <div className="text-center py-12">
                    <Users className="w-8 h-8 text-foreground/10 mx-auto mb-3" />
                    <p className="text-sm text-foreground/30">No team members yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {teamMembers.map((member: any) => (
                      <div key={member._id} className="flex items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                            {member.user?.name?.[0] || member.invitedEmail?.[0] || "?"}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground/80">{member.user?.name || member.invitedEmail || "Pending"}</p>
                            <p className="text-xs text-foreground/30">{member.role} · {member.status}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRemoveMember(member._id)}
                          className="p-2 rounded-lg hover:bg-muted text-foreground/30 hover:text-red-400 transition-colors"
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
              <h2 className="text-lg font-semibold text-foreground">Profile Settings</h2>
              <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
                {[
                  { label: "Name", value: user?.name || "User" },
                  { label: "Email", value: user?.email || "Not set" },
                  { label: "Role", value: user?.role || "member" },
                ].map((field) => (
                  <div key={field.label} className="flex items-center justify-between py-2">
                    <div>
                      <label className="text-xs font-medium text-foreground/60">{field.label}</label>
                      <p className="text-sm text-foreground/70 mt-0.5">{field.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <Button
                  onClick={handleSignOut}
                  variant="outline"
                  className="border-destructive/20 text-destructive hover:bg-destructive/10 rounded-xl h-10 text-sm"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </div>
          )}

          {activeSection === "billing" && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-lg font-semibold text-foreground">Billing & Plan</h2>
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-foreground/80">Current Plan</p>
                    <p className="text-xs text-foreground/40 mt-0.5">{org?.plan || "Free"} plan</p>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium capitalize">
                    {org?.plan || "free"}
                  </span>
                </div>
                <Button
                  className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-9 text-xs"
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
                  className="group flex items-start gap-4 p-5 rounded-2xl border border-border bg-card hover:bg-muted transition-all duration-200 text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-foreground/60 shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                      {section.title}
                    </h3>
                    <p className="text-xs text-foreground/40 mt-0.5">{section.description}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-foreground/20 group-hover:text-foreground/50 transition-colors shrink-0 mt-1" />
                </motion.button>
              );
            })}
          </div>

          {/* Danger Zone */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="rounded-2xl border border-destructive/20 bg-destructive/[0.02] p-6 lg:p-8"
          >
            <h3 className="text-base font-semibold text-destructive mb-2">Danger Zone</h3>
            <p className="text-sm text-foreground/40 mb-4">Irreversible actions that cannot be undone.</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10 rounded-xl h-10 text-sm">
                Delete Organization
              </Button>
              <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10 rounded-xl h-10 text-sm">
                Export All Data
              </Button>
            </div>
          </motion.div>
        </>
      )}

      {/* Invite Member Dialog */}
      <PromptDialog
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        title="Invite Team Member"
        description="Send an invitation to join your organization"
        fields={[
          { key: "email", label: "Email address", placeholder: "colleague@company.com", type: "email" },
          { key: "role", label: "Role", placeholder: "admin, editor, or viewer" },
        ]}
        onConfirm={handleInvite}
        confirmLabel="Send Invite"
      />

      {/* Edit Org Field Dialog */}
      <PromptDialog
        open={!!editOrgField}
        onOpenChange={(open) => { if (!open) setEditOrgField(null); }}
        title={`Edit ${editOrgField?.label || ""}`}
        fields={[
          { key: "value", label: editOrgField?.label || "", defaultValue: editOrgField?.value },
        ]}
        onConfirm={async (values) => {
          if (editOrgField) {
            await handleUpdateOrg(editOrgField.key, values.value);
            setEditOrgField(null);
          }
        }}
        confirmLabel="Save"
      />
    </div>
  );
}
