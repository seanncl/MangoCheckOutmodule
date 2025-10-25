import CheckoutSummary from "../CheckoutSummary";
import { useState } from "react";

export default function CheckoutSummaryExample() {
  const [discount, setDiscount] = useState(0);
  const [hasDiscount, setHasDiscount] = useState(false);

  const subtotal = 185;
  const tax = subtotal * 0.085;
  const total = subtotal - discount + tax;

  const handleApplyDiscount = (discountData: {
    type: "percentage" | "fixed";
    amount: number;
    reason: string;
  }) => {
    const discountValue =
      discountData.type === "percentage"
        ? (subtotal * discountData.amount) / 100
        : discountData.amount;
    setDiscount(discountValue);
    setHasDiscount(true);
    console.log("Discount applied:", discountData);
  };

  const handleRemoveDiscount = () => {
    setDiscount(0);
    setHasDiscount(false);
    console.log("Discount removed");
  };

  const handleCheckout = () => {
    console.log("Checkout clicked, total:", total);
  };

  return (
    <div className="max-w-sm">
      <CheckoutSummary
        subtotal={subtotal}
        tax={tax}
        discount={discount}
        total={total}
        onApplyDiscount={handleApplyDiscount}
        onRemoveDiscount={handleRemoveDiscount}
        onCheckout={handleCheckout}
        hasDiscount={hasDiscount}
      />
    </div>
  );
}
