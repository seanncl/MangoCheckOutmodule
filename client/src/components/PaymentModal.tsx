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
  X,
  Check,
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

const TIP_PERCENTAGES = [15, 18, 20, 25];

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

  const handleQuickCash = (amount: number) => {
    setCashTendered(amount.toString());
  };

  const handleAddPayment = (amount?: number) => {
    let paymentAmount = amount;
    
    if (!paymentAmount) {
      if (currentMethod === "cash" && cashTendered) {
        paymentAmount = Math.min(parseFloat(cashTendered), remaining);
      }
    }

    if (paymentAmount && paymentAmount > 0 && paymentAmount <= remaining + 0.01) {
      setPaymentMethods([
        ...paymentMethods,
        {
          type: currentMethod,
          amount: Math.min(paymentAmount, remaining),
        },
      ]);
      setCashTendered("");
      console.log("Payment method added:", { type: currentMethod, amount: paymentAmount });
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

  const quickCashAmounts = [
    Math.ceil(remaining),
    20,
    50,
    100,
  ].filter((amount, index, arr) => arr.indexOf(amount) === index && amount >= remaining);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Total Summary */}
          <Card className="p-4 bg-muted/30">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tip</span>
                <span className="font-medium text-green-600 dark:text-green-500">
                  ${tipAmount.toFixed(2)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="font-semibold">Total</span>
                <span className="text-xl font-bold">${totalWithTip.toFixed(2)}</span>
              </div>
            </div>
          </Card>

          {/* Tip Selection */}
          <div>
            <label className="text-sm font-medium mb-2 block">Add Tip</label>
            <div className="grid grid-cols-5 gap-2">
              {TIP_PERCENTAGES.map((percentage) => (
                <Button
                  key={percentage}
                  variant={tipPercentage === percentage ? "default" : "outline"}
                  onClick={() => handleSelectTipPercentage(percentage)}
                  className="h-10"
                  data-testid={`button-tip-${percentage}`}
                >
                  {percentage}%
                </Button>
              ))}
              <Button
                variant={tipPercentage === 0 || (tipPercentage === null && customTip === "0") ? "default" : "outline"}
                onClick={() => {
                  setTipPercentage(0);
                  setCustomTip("0");
                }}
                className="h-10"
                data-testid="button-no-tip"
              >
                No Tip
              </Button>
            </div>
            <Input
              type="number"
              placeholder="Custom tip amount"
              value={customTip}
              onChange={(e) => handleCustomTipChange(e.target.value)}
              className="mt-2"
              data-testid="input-custom-tip"
            />
          </div>

          <Separator />

          {/* Remaining Balance */}
          {remaining > 0.01 && (
            <Card className="p-4 bg-primary/5 border-primary/20">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Remaining</span>
                <span className="text-2xl font-bold text-primary" data-testid="text-remaining">
                  ${remaining.toFixed(2)}
                </span>
              </div>
            </Card>
          )}

          {/* Payment Methods */}
          <div>
            <label className="text-sm font-medium mb-2 block">Payment Method</label>
            <Tabs value={currentMethod} onValueChange={(v: any) => setCurrentMethod(v)}>
              <TabsList className="grid grid-cols-4 w-full h-12">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  return (
                    <TabsTrigger
                      key={method.id}
                      value={method.id}
                      className="flex flex-col gap-1 h-full"
                      data-testid={`tab-payment-${method.id}`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-xs">{method.label}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              <TabsContent value="card" className="space-y-3 mt-4">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    className="h-12"
                    onClick={() => handleAddPayment(remaining)}
                    disabled={remaining <= 0}
                    data-testid="button-card-exact"
                  >
                    Exact Amount
                  </Button>
                  <Button
                    className="h-12"
                    onClick={() => handleAddPayment(totalWithTip)}
                    disabled={paymentMethods.length > 0}
                    data-testid="button-card-full"
                  >
                    Full Amount
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="cash" className="space-y-3 mt-4">
                <div className="grid grid-cols-4 gap-2">
                  {quickCashAmounts.slice(0, 4).map((amount) => (
                    <Button
                      key={amount}
                      variant="outline"
                      className="h-12"
                      onClick={() => handleQuickCash(amount)}
                      data-testid={`button-quick-cash-${amount}`}
                    >
                      ${amount}
                    </Button>
                  ))}
                </div>
                <Input
                  type="number"
                  placeholder="Cash received"
                  value={cashTendered}
                  onChange={(e) => setCashTendered(e.target.value)}
                  className="text-lg h-12"
                  data-testid="input-cash-tendered"
                />
                {cashTendered && parseFloat(cashTendered) >= remaining && (
                  <Card className="p-3 bg-green-500/10 border-green-500/20">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Change Due</span>
                      <span className="text-lg font-bold text-green-600 dark:text-green-500" data-testid="text-change">
                        ${changeAmount.toFixed(2)}
                      </span>
                    </div>
                  </Card>
                )}
                <Button
                  className="w-full h-12"
                  onClick={() => handleAddPayment()}
                  disabled={!cashTendered || parseFloat(cashTendered) <= 0}
                  data-testid="button-add-cash"
                >
                  Add Cash Payment
                </Button>
              </TabsContent>

              <TabsContent value="gift_card" className="space-y-3 mt-4">
                <Button
                  className="w-full h-12"
                  onClick={() => handleAddPayment(remaining)}
                  disabled={remaining <= 0}
                  data-testid="button-add-gift-card"
                >
                  Pay ${remaining.toFixed(2)} with Gift Card
                </Button>
              </TabsContent>

              <TabsContent value="custom" className="space-y-3 mt-4">
                <Button
                  className="w-full h-12"
                  onClick={() => handleAddPayment(remaining)}
                  disabled={remaining <= 0}
                  data-testid="button-add-custom"
                >
                  Pay ${remaining.toFixed(2)}
                </Button>
              </TabsContent>
            </Tabs>
          </div>

          {/* Payment Summary */}
          {paymentMethods.length > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Payments Applied</label>
              {paymentMethods.map((method, index) => (
                <Card key={index} className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="capitalize">
                      {method.type.replace('_', ' ')}
                    </Badge>
                    <span className="font-medium">${method.amount.toFixed(2)}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() =>
                      setPaymentMethods(paymentMethods.filter((_, i) => i !== index))
                    }
                    data-testid={`button-remove-payment-${index}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </Card>
              ))}
            </div>
          )}

          {/* Complete Button */}
          <Button
            className="w-full h-14 text-base"
            onClick={handleComplete}
            disabled={remaining > 0.01}
            data-testid="button-complete-payment"
          >
            {remaining > 0.01 ? (
              `Pay ${remaining.toFixed(2)} to Complete`
            ) : (
              <>
                <Check className="h-5 w-5 mr-2" />
                Complete Payment
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
