import ServiceList, { TicketService, StaffMember } from "../ServiceList";
import { useState } from "react";

export default function ServiceListExample() {
  const [services, setServices] = useState<TicketService[]>([
    {
      id: "1",
      serviceId: "s1",
      serviceName: "Haircut - Women",
      price: 65,
      duration: 60,
      staffId: "staff1",
      staffName: "Sarah Johnson",
      status: "in_progress",
    },
    {
      id: "2",
      serviceId: "s2",
      serviceName: "Color - Full",
      price: 120,
      duration: 120,
      staffId: "staff2",
      staffName: "Mike Chen",
      status: "not_started",
    },
  ]);

  const staffMembers: StaffMember[] = [
    { id: "staff1", name: "Sarah Johnson", available: true },
    { id: "staff2", name: "Mike Chen", available: true },
    { id: "staff3", name: "Emily Davis", available: false },
    { id: "staff4", name: "Tom Wilson", available: true },
  ];

  const handleUpdateService = (
    serviceId: string,
    updates: Partial<TicketService>
  ) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, ...updates } : s))
    );
    console.log("Service updated:", serviceId, updates);
  };

  const handleRemoveService = (serviceId: string) => {
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
    console.log("Service removed:", serviceId);
  };

  return (
    <div className="max-w-3xl">
      <ServiceList
        services={services}
        staffMembers={staffMembers}
        onUpdateService={handleUpdateService}
        onRemoveService={handleRemoveService}
      />
    </div>
  );
}
