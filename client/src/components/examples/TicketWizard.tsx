import TicketWizard from "../TicketWizard";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StaffMember } from "../ServiceList";

export default function TicketWizardExample() {
  const [open, setOpen] = useState(false);

  const staffMembers: StaffMember[] = [
    { id: "staff1", name: "Sarah Johnson", available: true },
    { id: "staff2", name: "Mike Chen", available: true },
    { id: "staff3", name: "Emily Davis", available: false },
    { id: "staff4", name: "Tom Wilson", available: true },
  ];

  const handleComplete = () => {
    console.log("Ticket wizard completed");
    setOpen(false);
  };

  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open Ticket Wizard</Button>
      <TicketWizard
        open={open}
        onClose={() => setOpen(false)}
        onComplete={handleComplete}
        staffMembers={staffMembers}
      />
    </div>
  );
}
