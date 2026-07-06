import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface Field {
  key: string;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "number";
  defaultValue?: string;
}

interface PromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  fields: Field[];
  onConfirm: (values: Record<string, string>) => Promise<void> | void;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function PromptDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  onConfirm,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
}: PromptDialogProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm(values);
      onOpenChange(false);
      setValues({});
    } catch (error) {
      console.error(error);
    }
    setIsLoading(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setValues({});
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-foreground">{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-foreground/50">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="space-y-4 py-2">
          {fields.map((field) => (
            <div key={field.key} className="space-y-1.5">
              <label className="text-xs font-medium text-foreground/60">
                {field.label}
              </label>
              <Input
                type={field.type || "text"}
                placeholder={field.placeholder}
                defaultValue={field.defaultValue}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                className="h-10 bg-muted border-border text-foreground/70 placeholder:text-foreground/30 rounded-xl"
                autoFocus
              />
            </div>
          ))}
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            className="border-border text-foreground/70 hover:text-foreground rounded-xl h-10"
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>
          <Button
            onClick={handleConfirm}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-10"
            disabled={isLoading || fields.some((f) => !values[f.key]?.trim())}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              confirmLabel
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
