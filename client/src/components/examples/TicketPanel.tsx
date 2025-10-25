import TicketPanel from "../TicketPanel";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StaffMember } from "../ServiceList";

export default function TicketPanelExample() {
  const [open, setOpen] = useState(false);

  const staffMembers: StaffMember[] = [
    { id: "staff1", name: "Sarah Johnson", available: true },
    { id: "staff2", name: "Mike Chen", available: true },
    { id: "staff3", name: "Emily Davis", available: false },
    { id: "staff4", name: "Tom Wilson", available: true },
  ];

  return (
    <div>
      <Button onClick={() => setOpen(true)}>Open Ticket Panel</Button>
      <TicketPanel
        isOpen={open}
        onClose={() => setOpen(false)}
        staffMembers={staffMembers}
      />
    </div>
  );
}
