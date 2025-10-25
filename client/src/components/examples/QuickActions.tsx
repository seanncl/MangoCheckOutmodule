import QuickActions from "../QuickActions";
import { useState } from "react";
import { TicketService, StaffMember } from "../ServiceList";

export default function QuickActionsExample() {
  const [services, setServices] = useState<TicketService[]>([
    {
      id: "1",
      serviceId: "s1",
      serviceName: "Haircut",
      price: 65,
      duration: 60,
      status: "not_started",
    },
    {
      id: "2",
      serviceId: "s2",
      serviceName: "Color",
      price: 120,
      duration: 120,
      status: "not_started",
    },
  ]);

  const staffMembers: StaffMember[] = [
    { id: "staff1", name: "Sarah Johnson", available: true },
    { id: "staff2", name: "Mike Chen", available: true },
  ];

  const handleBulkUpdate = (updates: Partial<TicketService>) => {
    setServices((prev) => prev.map((s) => ({ ...s, ...updates })));
  };

  const handleAssignAllToStaff = (staffId: string) => {
    const staff = staffMembers.find((s) => s.id === staffId);
    setServices((prev) =>
      prev.map((s) => ({ ...s, staffId, staffName: staff?.name }))
    );
  };

  return (
    <div className="max-w-md p-4">
      <QuickActions
        services={services}
        staffMembers={staffMembers}
        onBulkUpdate={handleBulkUpdate}
        onAssignAllToStaff={handleAssignAllToStaff}
      />
      <pre className="mt-4 text-xs">{JSON.stringify(services, null, 2)}</pre>
    </div>
  );
}
