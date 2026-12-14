"use client";

import * as React from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/i18n";
import { api } from "@/lib/api";

interface FieldErrors {
  old?: string;
  next?: string;
  confirm?: string;
}

export function ChangePasswordDialog({
  open,
  onOpenChange,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const [oldPassword, setOldPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const oldRef = React.useRef<HTMLInputElement>(null);
  const newRef = React.useRef<HTMLInputElement>(null);
  const confirmRef = React.useRef<HTMLInputElement>(null);

  // reset fields and errors whenever the dialog closes
  React.useEffect(() => {
    if (!open) {
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFieldErrors({});
      setFormError(null);
    }
  }, [open]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const errors: FieldErrors = {};
    if (!oldPassword) {
      errors.old = t("Fill in the current password and the new password");
    }
    if (!newPassword) {
      errors.next = t("Fill in the current password and the new password");
    }
    if (newPassword && newPassword !== confirmPassword) {
      errors.confirm = t("The two new passwords do not match");
    }
    if (errors.old || errors.next || errors.confirm) {
      setFieldErrors(errors);
      if (errors.old) oldRef.current?.focus();
      else if (errors.next) newRef.current?.focus();
      else if (errors.confirm) confirmRef.current?.focus();
      return;
    }

    setFieldErrors({});
    setSaving(true);
    api
      .changePassword(oldPassword, newPassword)
      .then(() => {
        toast.success(t("Password changed"));
        onOpenChange(false);
      })
      .catch((err) => {
        const msg = t("Change failed: {error}", { error: (err as Error).message });
        setFormError(msg);
      })
      .finally(() => setSaving(false));
  }

  // The username stays bold; it is placed through a placeholder so the sentence is translated whole.
  const [descBefore, descAfter = ""] = t(
    "The username is fixed as {username}. Enter the current password to verify; login tokens issued before the change stay valid until they expire.",
  ).split("{username}");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} noValidate>
          <DialogHeader>
            <DialogTitle>{t("Change password")}</DialogTitle>
            <DialogDescription>
              {descBefore}
              <strong>ARTEX</strong>
              {descAfter}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cp-old">{t("Current password")}</Label>
              <Input
                ref={oldRef}
                id="cp-old"
                type="password"
                autoComplete="current-password"
                required
                aria-invalid={Boolean(fieldErrors.old)}
                aria-describedby={fieldErrors.old ? "cp-old-error" : undefined}
                value={oldPassword}
                disabled={saving}
                onChange={(e) => {
                  setOldPassword(e.target.value);
                  if (fieldErrors.old) setFieldErrors((prev) => ({ ...prev, old: undefined }));
                }}
              />
              {fieldErrors.old && (
                <p id="cp-old-error" className="text-destructive text-xs">
                  {fieldErrors.old}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cp-new">{t("New password")}</Label>
              <Input
                ref={newRef}
                id="cp-new"
                type="password"
                autoComplete="new-password"
                required
                aria-invalid={Boolean(fieldErrors.next)}
                aria-describedby={fieldErrors.next ? "cp-new-error" : undefined}
                value={newPassword}
                disabled={saving}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (fieldErrors.next) setFieldErrors((prev) => ({ ...prev, next: undefined }));
                }}
              />
              {fieldErrors.next && (
                <p id="cp-new-error" className="text-destructive text-xs">
                  {fieldErrors.next}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cp-confirm">{t("Confirm new password")}</Label>
              <Input
                ref={confirmRef}
                id="cp-confirm"
                type="password"
                autoComplete="new-password"
                required
                aria-invalid={Boolean(fieldErrors.confirm)}
                aria-describedby={fieldErrors.confirm ? "cp-confirm-error" : undefined}
                value={confirmPassword}
                disabled={saving}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirm) setFieldErrors((prev) => ({ ...prev, confirm: undefined }));
                }}
              />
              {fieldErrors.confirm && (
                <p id="cp-confirm-error" className="text-destructive text-xs">
                  {fieldErrors.confirm}
                </p>
              )}
            </div>
            {formError && (
              <div
                role="alert"
                className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-destructive text-xs"
              >
                {formError}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              {t("Cancel")}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? t("Changing…") : t("Confirm change")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
