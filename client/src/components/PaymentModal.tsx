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
  staffMembers?: { id: string; name: string; serviceTotal?: number }[];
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
  const [customPaymentName, setCustomPaymentName] = useState("");
  const [showTipDistribution, setShowTipDistribution] = useState(false);
  const [tipDistribution, setTipDistribution] = useState<TipDistribution[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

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
      
      // For custom, store the custom name
      if (currentMethod === "custom" && customPaymentName.trim()) {
        newPayment.customName = customPaymentName.trim();
      }
      
      setPaymentMethods([...paymentMethods, newPayment]);
      setCashTendered("");
      setCustomPaymentName("");
      console.log("Payment method added:", { type: currentMethod, amount: paymentAmount, tendered: tenderedAmount, customName: newPayment.customName });
    }
  };

  const handleComplete = () => {
    if (remaining <= 0.01) {
      // Show success animation
      setShowSuccess(true);
      
      // Wait for animation to complete before calling onComplete
      setTimeout(() => {
        onComplete({
          methods: paymentMethods,
          tip: tipAmount,
          tipDistribution: showTipDistribution && tipDistribution.length > 0 ? tipDistribution : undefined,
        });
        // Reset state for next use
        setStep("method");
        setPaymentMethods([]);
        setCashTendered("");
        setTipPercentage(20);
        setCustomTip("");
        setShowTipDistribution(false);
        setTipDistribution([]);
        setShowSuccess(false);
        console.log("Payment completed:", { 
          methods: paymentMethods, 
          tip: tipAmount,
          tipDistribution: showTipDistribution ? tipDistribution : undefined,
          totalCashTendered,
          changeToReturn: totalChangeToReturn 
        });
      }, 800);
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

  // Auto-distribute tip based on service revenue per staff
  const handleAutoDistributeTip = () => {
    if (tipAmount <= 0 || staffMembers.length === 0) return;
    
    const totalServiceRevenue = staffMembers.reduce((sum, s) => sum + (s.serviceTotal || 0), 0);
    
    if (totalServiceRevenue === 0) {
      // Equal split if no service totals
      handleEqualSplitTip();
      return;
    }
    
    const distribution = staffMembers.map(staff => ({
      staffId: staff.id,
      staffName: staff.name,
      amount: (tipAmount * (staff.serviceTotal || 0)) / totalServiceRevenue
    }));
    
    setTipDistribution(distribution);
    setShowTipDistribution(true);
  };

  // Equal split tip among all staff
  const handleEqualSplitTip = () => {
    if (tipAmount <= 0 || staffMembers.length === 0) return;
    
    const amountPerStaff = tipAmount / staffMembers.length;
    const distribution = staffMembers.map(staff => ({
      staffId: staff.id,
      staffName: staff.name,
      amount: amountPerStaff
    }));
    
    setTipDistribution(distribution);
    setShowTipDistribution(true);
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
      <DialogContent className="max-h-[95vh] sm:max-h-[90vh] w-full max-w-full sm:max-w-3xl flex flex-col p-0">
        <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-3 flex-shrink-0">
          <DialogTitle className="text-lg sm:text-xl">
            {step === "method" ? "Select payment" : "Payment details"}
          </DialogTitle>
        </DialogHeader>

        {/* Success Animation Overlay */}
        {showSuccess && (
          <div className="absolute inset-0 bg-background/95 flex items-center justify-center z-50 rounded-lg">
            <div className="flex flex-col items-center gap-4">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center checkmark-animate">
                <Check className="h-10 w-10 text-primary checkmark-icon" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-1">Payment Complete!</h3>
                <p className="text-sm text-muted-foreground">Processing your payment...</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-4 sm:pb-6">
          <div className="space-y-6">
          {step === "method" ? (
            <>
              {/* Payment Method Selection Grid */}
              <div>
                <h3 className="text-sm font-semibold mb-3">Payment methods</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    return (
                      <Card
                        key={method.id}
                        className="p-4 sm:p-6 cursor-pointer hover-elevate active-elevate-2 flex flex-col items-center justify-center gap-2 sm:gap-3"
                        onClick={() => handleSelectMethod(method.id as any)}
                        data-testid={`card-payment-method-${method.id}`}
                      >
                        <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-center">{method.label}</span>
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
                <label className="text-sm font-medium mb-3 block">Add Tip</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {TIP_PERCENTAGES.map((percentage) => (
                    <Button
                      key={percentage}
                      variant={tipPercentage === percentage ? "default" : "outline"}
                      onClick={() => handleSelectTipPercentage(percentage)}
                      className="h-11 sm:h-10 text-sm sm:text-base"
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
                    className="h-11 sm:h-10 text-sm sm:text-base"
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
                
                {/* Tip Distribution for Multiple Staff */}
                {staffMembers.length > 1 && tipAmount > 0 && (
                  <div className="mt-3 space-y-2">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleAutoDistributeTip}
                        className="flex-1"
                        data-testid="button-auto-distribute-tip"
                      >
                        Auto-Distribute
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleEqualSplitTip}
                        className="flex-1"
                        data-testid="button-equal-split-tip"
                      >
                        Split Equally
                      </Button>
                    </div>
                    
                    {showTipDistribution && tipDistribution.length > 0 && (
                      <Card className="p-3 bg-green-500/5 border-green-500/20">
                        <div className="text-xs font-medium text-muted-foreground mb-2">Tip Distribution</div>
                        <div className="space-y-1">
                          {tipDistribution.map((dist, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>{dist.staffName}</span>
                              <span className="font-semibold text-green-600 dark:text-green-500">
                                ${dist.amount.toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </Card>
                    )}
                  </div>
                )}
              </div>

              <Separator />

              {/* Payment Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Payment Progress</span>
                  <span className="font-medium">
                    ${amountPaid.toFixed(2)} / ${totalWithTip.toFixed(2)}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${Math.min((amountPaid / totalWithTip) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Remaining Balance - Prominent */}
              {remaining > 0.01 && (
                <Card className="p-6 bg-primary/10 border-primary/30">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Remaining Balance</p>
                      <p className="text-3xl font-bold text-primary" data-testid="text-remaining">
                        ${remaining.toFixed(2)}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-base px-3 py-1">
                      {((remaining / totalWithTip) * 100).toFixed(0)}% left
                    </Badge>
                  </div>
                </Card>
              )}

              {/* Paid in Full - Success Message */}
              {remaining <= 0.01 && amountPaid > 0 && (
                <Card className="p-6 bg-green-500/10 border-green-500/30">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                      <Check className="h-6 w-6 text-green-600 dark:text-green-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-green-600 dark:text-green-500">Payment Complete</p>
                      <p className="text-sm text-muted-foreground">Ready to finalize transaction</p>
                    </div>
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
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {quickCashAmounts.slice(0, 4).map((amount) => (
                      <Button
                        key={amount}
                        variant="outline"
                        className="h-11 sm:h-12"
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
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Payment Method Name</label>
                    <Input
                      type="text"
                      placeholder="e.g., Venmo, Check, PayPal"
                      value={customPaymentName}
                      onChange={(e) => setCustomPaymentName(e.target.value)}
                      className="text-base h-12"
                      data-testid="input-custom-payment-name"
                    />
                  </div>
                  <Button
                    className="w-full h-12 text-base"
                    onClick={() => handleAddPayment(remaining)}
                    disabled={remaining <= 0 || !customPaymentName.trim()}
                    data-testid="button-add-custom"
                  >
                    <DollarSign className="h-4 w-4 mr-2" />
                    Add {customPaymentName.trim() || "Custom"} Payment - ${remaining.toFixed(2)}
                  </Button>
                </div>
              )}

              {/* Payment Summary */}
              {paymentMethods.length > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-medium">Payments Applied</label>
                    <span className="text-sm text-muted-foreground">{paymentMethods.length} method{paymentMethods.length > 1 ? 's' : ''}</span>
                  </div>
                  {paymentMethods.map((method, index) => (
                    <Card key={index} className="p-3 flex items-center justify-between hover-elevate">
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary" className="capitalize">
                          {method.customName || method.type.replace('_', ' ')}
                        </Badge>
                        <span className="font-semibold text-base">${method.amount.toFixed(2)}</span>
                        {method.type === "cash" && method.tendered && (
                          <span className="text-xs text-muted-foreground">
                            (Tendered: ${method.tendered.toFixed(2)})
                          </span>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        onClick={() =>
                          setPaymentMethods(paymentMethods.filter((_, i) => i !== index))
                        }
                        aria-label={`Remove ${method.customName || method.type.replace('_', ' ')} payment`}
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
