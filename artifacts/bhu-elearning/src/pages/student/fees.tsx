import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { apiFetch } from "@/lib/apiFetch";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { CreditCard, CheckCircle2, Building2, Smartphone, ShieldCheck, Receipt } from "lucide-react";

interface Fee {
  id: number;
  title: string;
  amount: string;
  currency: string;
  dueDate: string | null;
  status: string;
  courseName?: string | null;
}

interface MeResp {
  fees: Fee[];
  total: number;
  outstanding: number;
  currency: string;
}

interface ReceiptData {
  reference: string;
  channel: string;
  amount: number;
  currency: string;
  paidAt: string;
  title: string;
}

type Channel = "card" | "bank_transfer" | "ussd";

const naira = (n: number) =>
  `₦${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Fees() {
  const { toast } = useToast();
  const [data, setData] = useState<MeResp | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFee, setActiveFee] = useState<Fee | null>(null);
  const [channel, setChannel] = useState<Channel>("card");
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const load = () =>
    apiFetch<MeResp>("/fees/me")
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  async function completeDemoPayment() {
    if (!activeFee) return;
    setProcessing(true);
    try {
      const init = await apiFetch<{ reference: string; amount: number; currency: string }>(
        "/payments/initialize",
        {
          method: "POST",
          body: JSON.stringify({ feeId: activeFee.id, channel }),
        },
      );

      const verified = await apiFetch<{
        status: string;
        reference: string;
        channel: string;
        amount: number;
        currency: string;
        paidAt: string;
      }>("/payments/verify", {
        method: "POST",
        body: JSON.stringify({
          feeId: activeFee.id,
          reference: init.reference,
          channel,
        }),
      });

      setReceipt({
        reference: verified.reference,
        channel: verified.channel,
        amount: verified.amount,
        currency: verified.currency,
        paidAt: verified.paidAt,
        title: activeFee.title,
      });
      setActiveFee(null);
      toast({ title: "Payment verified", description: `Ref: ${verified.reference}` });
      await load();
    } catch {
      toast({
        title: "Payment failed",
        description: "Could not process demo payment.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <PageHeader
          title="Fees & Payments"
          description="View your fees and pay via the BHU Demo Payment Gateway"
          badge="Demo Gateway"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Stat label="Total billed" value={naira(data?.total ?? 0)} />
          <Stat label="Outstanding" value={naira(data?.outstanding ?? 0)} />
          <Stat label="Currency" value={data?.currency ?? "NGN"} />
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : !data || data.fees.length === 0 ? (
          <p className="text-sm text-muted-foreground">No fees recorded.</p>
        ) : (
          <div className="rounded-2xl border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-left">
                  <th className="p-3">Item</th>
                  <th className="p-3">Course</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Due</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.fees.map((f) => (
                  <tr key={f.id} className="border-t">
                    <td className="p-3 font-medium">{f.title}</td>
                    <td className="p-3 text-muted-foreground">{f.courseName ?? "—"}</td>
                    <td className="p-3">{naira(Number(f.amount))}</td>
                    <td className="p-3 text-muted-foreground">
                      {f.dueDate ? new Date(f.dueDate).toLocaleDateString() : "—"}
                    </td>
                    <td className="p-3 capitalize">{f.status}</td>
                    <td className="p-3">
                      {f.status === "paid" || f.status === "waived" ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 text-xs font-medium">
                          <CheckCircle2 className="h-4 w-4" /> Settled
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => {
                            setChannel("card");
                            setActiveFee(f);
                          }}
                        >
                          <CreditCard className="h-4 w-4 mr-1.5" /> Pay Now
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="rounded-2xl border border-dashed bg-muted/30 p-5 text-sm">
          <p className="font-semibold flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" /> BHU Demo Payment Gateway (Test Mode)
          </p>
          <p className="text-muted-foreground mt-1">
            Payments run in safe demo mode using <code className="text-xs">/api/payments/initialize</code> and{" "}
            <code className="text-xs">/api/payments/verify</code>. In production, swap in your Paystack or Flutterwave secret key to process live NGN transactions.
          </p>
        </div>
      </div>

      {/* Demo Payment Gateway Checkout Modal */}
      <Dialog open={!!activeFee} onOpenChange={(o) => !o && setActiveFee(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>BHU Pay Checkout</span>
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                DEMO MODE
              </span>
            </DialogTitle>
          </DialogHeader>

          {activeFee && (
            <div className="space-y-4">
              <div className="rounded-xl border bg-muted/40 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Paying for</p>
                  <p className="font-semibold text-sm">{activeFee.title}</p>
                </div>
                <p className="font-display text-lg font-bold text-primary">
                  {naira(Number(activeFee.amount))}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "card", label: "Card", icon: CreditCard },
                    { id: "bank_transfer", label: "Transfer", icon: Building2 },
                    { id: "ussd", label: "USSD", icon: Smartphone },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setChannel(id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-medium transition-colors ${
                      channel === id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-muted/50"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
              </div>

              {channel === "card" && (
                <div className="space-y-2.5 rounded-xl border p-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-muted-foreground">Test Card Number</label>
                    <Input readOnly value="4084 0840 8408 4084" className="font-mono h-9" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-muted-foreground">Expiry</label>
                      <Input readOnly value="12/29" className="font-mono h-9" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-muted-foreground">CVV</label>
                      <Input readOnly value="408" className="font-mono h-9" />
                    </div>
                  </div>
                </div>
              )}

              {channel === "bank_transfer" && (
                <div className="rounded-xl border bg-muted/30 p-3.5 text-xs space-y-1">
                  <p className="text-muted-foreground">Demo Virtual Account (Paystack-Titan)</p>
                  <p className="font-mono text-sm font-bold">9900 1234 5678</p>
                  <p className="text-muted-foreground">Bingham University Bursary (Demo)</p>
                </div>
              )}

              {channel === "ussd" && (
                <div className="rounded-xl border bg-muted/30 p-3.5 text-xs space-y-1">
                  <p className="text-muted-foreground">Dial Demo USSD Code</p>
                  <p className="font-mono text-sm font-bold">*737*000*{Math.round(Number(activeFee.amount))}#</p>
                  <p className="text-muted-foreground">Click Complete Payment below after dialing</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setActiveFee(null)}>
              Cancel
            </Button>
            <Button type="button" disabled={processing} onClick={completeDemoPayment}>
              {processing ? "Verifying..." : `Pay ${activeFee ? naira(Number(activeFee.amount)) : ""}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Receipt Modal */}
      <Dialog open={!!receipt} onOpenChange={(o) => !o && setReceipt(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-600">
              <Receipt className="h-5 w-5" /> Payment Receipt
            </DialogTitle>
          </DialogHeader>
          {receipt && (
            <div className="space-y-3 rounded-xl border bg-muted/30 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Reference</span>
                <span className="font-mono font-semibold">{receipt.reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fee Item</span>
                <span className="font-medium">{receipt.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Channel</span>
                <span className="capitalize font-medium">{receipt.channel.replace("_", " ")}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount Paid</span>
                <span className="font-bold text-foreground">{naira(receipt.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span>{new Date(receipt.paidAt).toLocaleString()}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" onClick={() => setReceipt(null)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}
