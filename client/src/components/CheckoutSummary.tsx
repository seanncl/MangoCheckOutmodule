import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tag, Percent } from "lucide-react";

export interface CheckoutSummaryProps {
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  onApplyDiscount: (discount: { type: "percentage" | "fixed"; amount: number; reason: string }) => void;
  onRemoveDiscount: () => void;
  onCheckout: () => void;
  hasDiscount: boolean;
}

export default function CheckoutSummary({
  subtotal,
  tax,
  discount,
  total,
  onApplyDiscount,
  onRemoveDiscount,
  onCheckout,
  hasDiscount,
}: CheckoutSummaryProps) {
  const [showDiscountForm, setShowDiscountForm] = useState(false);
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [discountAmount, setDiscountAmount] = useState("");
  const [discountReason, setDiscountReason] = useState("");

  const handleApplyDiscount = () => {
    const amount = parseFloat(discountAmount);
    if (amount > 0 && discountReason.trim()) {
      onApplyDiscount({
        type: discountType,
        amount,
        reason: discountReason,
      });
      setShowDiscountForm(false);
      setDiscountAmount("");
      setDiscountReason("");
      console.log("Discount applied:", { discountType, amount, discountReason });
    }
  };

  return (
    <Card className="p-6 sticky top-4">
      <h3 className="font-semibold text-lg mb-4">Summary</h3>
      
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium" data-testid="text-subtotal">
            ${subtotal.toFixed(2)}
          </span>
        </div>

        {hasDiscount && (
          <div className="flex justify-between text-sm items-center">
            <span className="text-green-600 dark:text-green-400">Discount</span>
            <div className="flex items-center gap-2">
              <span className="font-medium text-green-600 dark:text-green-400" data-testid="text-discount">
                -${discount.toFixed(2)}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={onRemoveDiscount}
                className="h-6 px-2 text-xs"
                data-testid="button-remove-discount"
              >
                Remove
              </Button>
            </div>
          </div>
        )}

        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Tax (8.5%)</span>
          <span className="font-medium" data-testid="text-tax">
            ${tax.toFixed(2)}
          </span>
        </div>

        <Separator />

        <div className="flex justify-between">
          <span className="font-semibold text-lg">Total</span>
          <span className="font-bold text-2xl" data-testid="text-total">
            ${total.toFixed(2)}
          </span>
        </div>
      </div>

      {!hasDiscount && !showDiscountForm && (
        <Button
          variant="outline"
          className="w-full mt-4 gap-2"
          onClick={() => setShowDiscountForm(true)}
          data-testid="button-add-discount"
        >
          <Tag className="h-4 w-4" />
          Add Discount
        </Button>
      )}

      {showDiscountForm && (
        <div className="mt-4 p-4 bg-muted/50 rounded-md space-y-3">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Type</label>
            <Select
              value={discountType}
              onValueChange={(value: "percentage" | "fixed") =>
                setDiscountType(value)
              }
            >
              <SelectTrigger data-testid="select-discount-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">Percentage (%)</SelectItem>
                <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Amount</label>
            <Input
              type="number"
              value={discountAmount}
              onChange={(e) => setDiscountAmount(e.target.value)}
              placeholder={discountType === "percentage" ? "10" : "15.00"}
              data-testid="input-discount-amount"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-1.5 block">Reason *</label>
            <Input
              value={discountReason}
              onChange={(e) => setDiscountReason(e.target.value)}
              placeholder="e.g., First-time client"
              data-testid="input-discount-reason"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleApplyDiscount}
              className="flex-1"
              disabled={!discountAmount || !discountReason.trim()}
              data-testid="button-apply-discount"
            >
              Apply
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowDiscountForm(false);
                setDiscountAmount("");
                setDiscountReason("");
              }}
              data-testid="button-cancel-discount"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <Button
        className="w-full mt-6 h-12 text-base"
        onClick={onCheckout}
        disabled={total <= 0}
        data-testid="button-checkout"
      >
        Complete - ${total.toFixed(2)}
      </Button>

      <div className="flex gap-2 mt-3">
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => console.log("Save for later clicked")}
          data-testid="button-save-later"
        >
          Save for Later
        </Button>
        <Button
          variant="ghost"
          className="flex-1"
          onClick={() => console.log("Discard clicked")}
          data-testid="button-discard"
        >
          Discard
        </Button>
      </div>
    </Card>
  );
}
