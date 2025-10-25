import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CreditCard,
  Banknote,
  Gift,
  Smartphone,
  Minus,
  Plus,
} from "lucide-react";

export interface PaymentMethod {
  type: "card" | "cash" | "gift_card" | "custom";
  amount: number;
  customName?: string;
}

export interface TipDistribution {
  staffId: string;
  staffName: string;
  amount: number;
}

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  total: number;
  onComplete: (payment: {
    methods: PaymentMethod[];
    tip: number;
    tipDistribution?: TipDistribution[];
  }) => void;
  staffMembers?: { id: string; name: string }[];
}

const TIP_PERCENTAGES = [18, 20, 22];

export default function PaymentModal({
  open,
  onClose,
  total,
  onComplete,
  staffMembers = [],
}: PaymentModalProps) {
  const [tipPercentage, setTipPercentage] = useState<number | null>(20);
  const [customTip, setCustomTip] = useState("");
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [currentMethod, setCurrentMethod] = useState<"card" | "cash" | "gift_card" | "custom">("card");
  const [currentAmount, setCurrentAmount] = useState("");
  const [cashTendered, setCashTendered] = useState("");

  const tipAmount = tipPercentage
    ? (total * tipPercentage) / 100
    : parseFloat(customTip) || 0;

  const totalWithTip = total + tipAmount;
  const amountPaid = paymentMethods.reduce((sum, m) => sum + m.amount, 0);
  const remaining = totalWithTip - amountPaid;
  const changeAmount = currentMethod === "cash" && cashTendered
    ? parseFloat(cashTendered) - remaining
    : 0;

  const handleAddPayment = () => {
    const amount = currentMethod === "cash" && cashTendered
      ? Math.min(parseFloat(cashTendered), remaining)
      : parseFloat(currentAmount);

    if (amount > 0 && amount <= remaining) {
      setPaymentMethods([
        ...paymentMethods,
        {
          type: currentMethod,
          amount,
        },
      ]);
      setCurrentAmount("");
      setCashTendered("");
      console.log("Payment method added:", { type: currentMethod, amount });
    }
  };

  const handleComplete = () => {
    if (remaining <= 0.01) {
      onComplete({
        methods: paymentMethods,
        tip: tipAmount,
      });
      console.log("Payment completed:", { methods: paymentMethods, tip: tipAmount });
    }
  };

  const handleSelectTipPercentage = (percentage: number) => {
    setTipPercentage(percentage);
    setCustomTip("");
    console.log("Tip percentage selected:", percentage);
  };

  const handleCustomTipChange = (value: string) => {
    setCustomTip(value);
    setTipPercentage(null);
    console.log("Custom tip entered:", value);
  };

  const PAYMENT_METHODS = [
    { id: "card", label: "Card", icon: CreditCard },
    { id: "cash", label: "Cash", icon: Banknote },
    { id: "gift_card", label: "Gift Card", icon: Gift },
    { id: "custom", label: "Other", icon: Smartphone },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <Card className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Subtotal</p>
              <p className="text-2xl font-bold">${total.toFixed(2)}</p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Tip</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                ${tipAmount.toFixed(2)}
              </p>
            </Card>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Select Tip</label>
            <div className="grid grid-cols-4 gap-2">
              {TIP_PERCENTAGES.map((percentage) => (
                <Button
                  key={percentage}
                  variant={tipPercentage === percentage ? "default" : "outline"}
                  onClick={() => handleSelectTipPercentage(percentage)}
                  data-testid={`button-tip-${percentage}`}
                >
                  {percentage}%
                </Button>
              ))}
              <Button
                variant={tipPercentage === null ? "default" : "outline"}
                onClick={() => {
                  setTipPercentage(null);
                  setCustomTip("0");
                }}
                data-testid="button-no-tip"
              >
                No Tip
              </Button>
            </div>
            <div className="mt-2">
              <Input
                type="number"
                placeholder="Custom tip amount"
                value={customTip}
                onChange={(e) => handleCustomTipChange(e.target.value)}
                data-testid="input-custom-tip"
              />
            </div>
          </div>

          <Separator />

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium">Payment Methods</label>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Remaining</p>
                <p className="text-xl font-bold" data-testid="text-remaining">
                  ${remaining.toFixed(2)}
                </p>
              </div>
            </div>

            <Tabs value={currentMethod} onValueChange={(v: any) => setCurrentMethod(v)}>
              <TabsList className="grid grid-cols-4 w-full">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  return (
                    <TabsTrigger
                      key={method.id}
                      value={method.id}
                      data-testid={`tab-payment-${method.id}`}
                    >
                      <Icon className="h-4 w-4" />
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              <TabsContent value="card" className="space-y-3 mt-4">
                <Input
                  type="number"
                  placeholder="Amount"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  data-testid="input-card-amount"
                />
                <Button
                  className="w-full"
                  onClick={handleAddPayment}
                  disabled={!currentAmount || parseFloat(currentAmount) <= 0}
                  data-testid="button-add-card"
                >
                  Add Card Payment
                </Button>
              </TabsContent>

              <TabsContent value="cash" className="space-y-3 mt-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">
                    Cash Tendered
                  </label>
                  <Input
                    type="number"
                    placeholder="Amount received"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    data-testid="input-cash-tendered"
                  />
                </div>
                {changeAmount > 0 && (
                  <Card className="p-3 bg-accent">
                    <p className="text-sm text-muted-foreground">Change Due</p>
                    <p className="text-lg font-bold" data-testid="text-change">
                      ${changeAmount.toFixed(2)}
                    </p>
                  </Card>
                )}
                <Button
                  className="w-full"
                  onClick={handleAddPayment}
                  disabled={!cashTendered || parseFloat(cashTendered) <= 0}
                  data-testid="button-add-cash"
                >
                  Add Cash Payment
                </Button>
              </TabsContent>

              <TabsContent value="gift_card" className="space-y-3 mt-4">
                <Input
                  type="number"
                  placeholder="Amount"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  data-testid="input-gift-card-amount"
                />
                <Button
                  className="w-full"
                  onClick={handleAddPayment}
                  disabled={!currentAmount || parseFloat(currentAmount) <= 0}
                  data-testid="button-add-gift-card"
                >
                  Add Gift Card Payment
                </Button>
              </TabsContent>

              <TabsContent value="custom" className="space-y-3 mt-4">
                <Input
                  type="number"
                  placeholder="Amount"
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  data-testid="input-custom-amount"
                />
                <Button
                  className="w-full"
                  onClick={handleAddPayment}
                  disabled={!currentAmount || parseFloat(currentAmount) <= 0}
                  data-testid="button-add-custom"
                >
                  Add Payment
                </Button>
              </TabsContent>
            </Tabs>

            {paymentMethods.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium">Added Payments</p>
                {paymentMethods.map((method, index) => (
                  <Card key={index} className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{method.type}</Badge>
                      <span className="font-medium">${method.amount.toFixed(2)}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setPaymentMethods(paymentMethods.filter((_, i) => i !== index))
                      }
                      data-testid={`button-remove-payment-${index}`}
                    >
                      Remove
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <Button
            className="w-full h-12 text-base"
            onClick={handleComplete}
            disabled={remaining > 0.01}
            data-testid="button-complete-payment"
          >
            Complete Payment - ${totalWithTip.toFixed(2)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
