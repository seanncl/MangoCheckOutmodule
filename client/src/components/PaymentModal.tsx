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
import {
  CreditCard,
  Banknote,
  Gift,
  Smartphone,
  X,
  Check,
  QrCode,
  DollarSign,
} from "lucide-react";

export interface PaymentMethod {
  type: "card" | "cash" | "gift_card" | "custom";
  amount: number;
  customName?: string;
  tendered?: number; // For cash: actual amount given by customer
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
  const [step, setStep] = useState<"method" | "details">("method");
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
  
  // Calculate total cash tendered and change
  const totalCashTendered = paymentMethods
    .filter(m => m.type === "cash")
    .reduce((sum, m) => sum + (m.tendered || m.amount), 0);
  const totalCashApplied = paymentMethods
    .filter(m => m.type === "cash")
    .reduce((sum, m) => sum + m.amount, 0);
  const totalChangeToReturn = Math.max(0, totalCashTendered - totalCashApplied);

  const handleQuickCash = (amount: number) => {
    setCashTendered(amount.toString());
  };

  const handleAddPayment = (amount?: number) => {
    let paymentAmount = amount;
    let tenderedAmount = amount;
    
    if (!paymentAmount) {
      if (currentMethod === "cash" && cashTendered) {
        tenderedAmount = parseFloat(cashTendered);
        paymentAmount = Math.min(tenderedAmount, remaining);
      }
    }

    if (paymentAmount && paymentAmount > 0) {
      const newPayment: PaymentMethod = {
        type: currentMethod,
        amount: Math.min(paymentAmount, remaining),
      };
      
      // For cash, store the tendered amount for change calculation
      if (currentMethod === "cash" && tenderedAmount) {
        newPayment.tendered = tenderedAmount;
      }
      
      setPaymentMethods([...paymentMethods, newPayment]);
      setCashTendered("");
      console.log("Payment method added:", { type: currentMethod, amount: paymentAmount, tendered: tenderedAmount });
    }
  };

  const handleComplete = () => {
    if (remaining <= 0.01) {
      onComplete({
        methods: paymentMethods,
        tip: tipAmount,
      });
      // Reset state for next use
      setStep("method");
      setPaymentMethods([]);
      setCashTendered("");
      setTipPercentage(20);
      setCustomTip("");
      console.log("Payment completed:", { 
        methods: paymentMethods, 
        tip: tipAmount,
        totalCashTendered,
        changeToReturn: totalChangeToReturn 
      });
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
    { id: "card", label: "Credit Card", icon: CreditCard },
    { id: "cash", label: "Cash", icon: Banknote },
    { id: "gift_card", label: "Gift card", icon: Gift },
    { id: "custom", label: "Other", icon: DollarSign },
  ];

  const handleSelectMethod = (methodId: "card" | "cash" | "gift_card" | "custom") => {
    setCurrentMethod(methodId);
    setStep("details");
  };

  const quickCashAmounts = [
    Math.ceil(remaining),
    20,
    50,
    100,
  ].filter((amount, index, arr) => arr.indexOf(amount) === index && amount >= remaining);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {step === "method" ? "Select payment" : "Payment details"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {step === "method" ? (
            <>
              {/* Payment Method Selection Grid */}
              <div>
                <h3 className="text-sm font-semibold mb-3">Payment methods</h3>
                <div className="grid grid-cols-3 gap-3">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    return (
                      <Card
                        key={method.id}
                        className="p-6 cursor-pointer hover-elevate active-elevate-2 flex flex-col items-center justify-center gap-3"
                        onClick={() => handleSelectMethod(method.id as any)}
                        data-testid={`card-payment-method-${method.id}`}
                      >
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Icon className="h-6 w-6 text-primary" />
                        </div>
                        <span className="text-sm font-medium">{method.label}</span>
                      </Card>
                    );
                  })}
                </div>
              </div>

              {/* Total Summary on Method Selection */}
              <Card className="p-4 bg-muted/30">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">To pay</span>
                  <span className="text-2xl font-bold">${total.toFixed(2)}</span>
                </div>
              </Card>
            </>
          ) : (
            <>
              {/* Back Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStep("method");
                  setCashTendered("");
                }}
                className="gap-2"
                data-testid="button-back-to-methods"
              >
                ← Back to payment methods
              </Button>

              {/* Total with Tip */}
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

              {/* Payment Method Details */}
              {currentMethod === "card" && (
                <Button
                  className="w-full h-12 text-base"
                  onClick={() => handleAddPayment(remaining)}
                  disabled={remaining <= 0}
                  data-testid="button-charge-card"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Charge ${remaining.toFixed(2)}
                </Button>
              )}

              {currentMethod === "cash" && (
                <div className="space-y-3">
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
                          ${(parseFloat(cashTendered) - remaining).toFixed(2)}
                        </span>
                      </div>
                    </Card>
                  )}
                  {totalChangeToReturn > 0 && paymentMethods.some(m => m.type === "cash") && (
                    <Card className="p-3 bg-amber-500/10 border-amber-500/20">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Total Change to Return</span>
                        <span className="text-lg font-bold text-amber-600 dark:text-amber-500">
                          ${totalChangeToReturn.toFixed(2)}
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
                </div>
              )}

              {currentMethod === "gift_card" && (
                <Button
                  className="w-full h-12 text-base"
                  onClick={() => handleAddPayment(remaining)}
                  disabled={remaining <= 0}
                  data-testid="button-add-gift-card"
                >
                  <Gift className="h-4 w-4 mr-2" />
                  Charge ${remaining.toFixed(2)}
                </Button>
              )}

              {currentMethod === "custom" && (
                <Button
                  className="w-full h-12 text-base"
                  onClick={() => handleAddPayment(remaining)}
                  disabled={remaining <= 0}
                  data-testid="button-add-custom"
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Charge ${remaining.toFixed(2)}
                </Button>
              )}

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
                  `Pay $${remaining.toFixed(2)} to Complete`
                ) : (
                  <>
                    <Check className="h-5 w-5 mr-2" />
                    Complete Payment
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
