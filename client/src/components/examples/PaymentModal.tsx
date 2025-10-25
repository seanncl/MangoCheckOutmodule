import PaymentModal from "../PaymentModal";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function PaymentModalExample() {
  const [open, setOpen] = useState(false);

  const handleComplete = (payment: any) => {
    console.log("Payment completed:", payment);
    setOpen(false);
  };

  const staffMembers = [
    { id: "staff1", name: "Sarah Johnson" },
    { id: "staff2", name: "Mike Chen" },
  ];

  return (
    <div>
      <Button onClick={() => setOpen(true)} data-testid="button-open-payment">
        Open Payment Modal
      </Button>
      <PaymentModal
        open={open}
        onClose={() => setOpen(false)}
        total={185}
        onComplete={handleComplete}
        staffMembers={staffMembers}
      />
    </div>
  );
}
