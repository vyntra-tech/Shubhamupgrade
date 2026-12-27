import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast-context";
import { adminService } from "@/services/admin.service";
import { useDocumentMeta } from "@/hooks/use-document-meta";

export function AdminAccountSettingsPage() {
  useDocumentMeta("Account Settings | Shubham Upgrade Admin");
  const toast = useToast();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "account"],
    queryFn: ({ signal }) => adminService.getAccount(signal),
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (data?.account) {
      setName(data.account.name);
      setEmail(data.account.email);
    }
  }, [data]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await adminService.updateAccount({
        name: name.trim(),
        email: email.trim(),
        currentPassword,
        ...(newPassword ? { newPassword } : {}),
      });
      setCurrentPassword("");
      setNewPassword("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "account"] }),
        queryClient.invalidateQueries({ queryKey: ["auth", "session"] }),
      ]);
      toast.success("Administrator account updated!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update account.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !data?.account) {
    return (
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-sm text-[#64748B]">
        Loading account settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Account Settings</h1>
        <p className="text-sm text-[#475569]">
          Update your administrator display name, login email, or password.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#FF6B00]" />
            Administrator Credentials
          </h2>
          <Badge variant="orange" className="uppercase">
            {data.account.role}
          </Badge>
        </div>

        <div>
          <Label htmlFor="acc-name">Display Name *</Label>
          <Input
            id="acc-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="acc-email">Admin Email *</Label>
          <Input
            id="acc-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="acc-cur-pw">Current Password * (required to save changes)</Label>
          <Input
            id="acc-cur-pw"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="acc-new-pw">New Password (Optional, min 8 characters)</Label>
          <Input
            id="acc-new-pw"
            type="password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Leave blank to keep existing password"
          />
        </div>

        <Button type="submit" disabled={saving}>
          {saving ? "Updating..." : "Save Account Changes"}
        </Button>
      </form>
    </div>
  );
}
