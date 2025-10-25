import ServiceListGrouped from "../ServiceListGrouped";
import { useState } from "react";
import { TicketService, StaffMember } from "../ServiceList";

export default function ServiceListGroupedExample() {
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
      staffId: "staff1",
      staffName: "Sarah Johnson",
      status: "not_started",
    },
    {
      id: "3",
      serviceId: "s3",
      serviceName: "Blowout",
      price: 55,
      duration: 45,
      staffId: "staff1",
      staffName: "Sarah Johnson",
      status: "not_started",
    },
    {
      id: "4",
      serviceId: "s4",
      serviceName: "Manicure",
      price: 35,
      duration: 30,
      staffId: "staff2",
      staffName: "Mike Chen",
      status: "not_started",
    },
    {
      id: "5",
      serviceId: "s5",
      serviceName: "Pedicure",
      price: 50,
      duration: 45,
      status: "not_started",
    },
  ]);

  const staffMembers: StaffMember[] = [
    { id: "staff1", name: "Sarah Johnson", available: true },
    { id: "staff2", name: "Mike Chen", available: true },
    { id: "staff3", name: "Emily Davis", available: false },
  ];

  const handleUpdateService = (
    serviceId: string,
    updates: Partial<TicketService>
  ) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, ...updates } : s))
    );
  };

  const handleRemoveService = (serviceId: string) => {
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
  };

  return (
    <div className="max-w-2xl">
      <ServiceListGrouped
        services={services}
        staffMembers={staffMembers}
        onUpdateService={handleUpdateService}
        onRemoveService={handleRemoveService}
      />
    </div>
  );
}
