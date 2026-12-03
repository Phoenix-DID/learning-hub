import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { parseCsv } from "@/lib/csv";
import { Upload, FileSpreadsheet } from "lucide-react";

interface CsvImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  sampleCsv: string;
  onImport: (rows: Array<Record<string, string>>) => Promise<void>;
}

export function CsvImportDialog({
  open,
  onOpenChange,
  title,
  description,
  sampleCsv,
  onImport,
}: CsvImportDialogProps) {
  const [csvText, setCsvText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const parsed = parseCsv(csvText);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvText(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  async function handleSubmit() {
    if (parsed.length === 0) return;
    setSubmitting(true);
    try {
      await onImport(parsed);
      setCsvText("");
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            {title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">{description}</p>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed bg-muted/40 p-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-primary hover:underline">
              <Upload className="h-4 w-4" />
              <span>Choose .csv file</span>
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleFile} />
            </label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => setCsvText(sampleCsv)}
            >
              Load sample CSV
            </Button>
          </div>

          <Textarea
            rows={6}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={sampleCsv}
            className="font-mono text-xs"
          />

          <p className="text-xs text-muted-foreground">
            Detected rows ready to import:{" "}
            <span className="font-semibold text-foreground">{parsed.length}</span>
          </p>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={parsed.length === 0 || submitting}
            onClick={handleSubmit}
          >
            {submitting ? "Importing..." : `Import ${parsed.length} Row(s)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
