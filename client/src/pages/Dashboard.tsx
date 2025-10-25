import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import TicketWizard from "@/components/TicketWizard";
import { StaffMember } from "@/components/ServiceList";
import {
  Plus,
  Calendar,
  DollarSign,
  Users,
  Clock,
  TrendingUp,
} from "lucide-react";

const MOCK_STAFF: StaffMember[] = [
  { id: "staff1", name: "Sarah Johnson", available: true },
  { id: "staff2", name: "Mike Chen", available: true },
  { id: "staff3", name: "Emily Davis", available: false },
  { id: "staff4", name: "Tom Wilson", available: true },
  { id: "staff5", name: "Lisa Martinez", available: true },
];

const MOCK_TICKETS = [
  {
    id: "1",
    clientName: "Jessica Parker",
    services: ["Haircut - Women", "Color - Full"],
    total: 185,
    status: "in_progress",
    time: "2:30 PM",
  },
  {
    id: "2",
    clientName: "Michael Brown",
    services: ["Haircut - Men"],
    total: 45,
    status: "completed",
    time: "1:45 PM",
  },
  {
    id: "3",
    clientName: "Walk-in",
    services: ["Manicure", "Pedicure"],
    total: 85,
    status: "pending",
    time: "3:00 PM",
  },
];

export default function Dashboard() {
  const [showWizard, setShowWizard] = useState(false);

  const handleCompleteTicket = () => {
    setShowWizard(false);
    console.log("Ticket completed successfully");
  };

  const handleOpenTicket = (ticketId: string) => {
    console.log("Opening ticket:", ticketId);
    setShowWizard(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Mango POS</h1>
              <p className="text-sm text-muted-foreground">
                Salon Management System
              </p>
            </div>
            <Button
              size="lg"
              className="gap-2 h-12"
              onClick={() => setShowWizard(true)}
              data-testid="button-create-ticket"
            >
              <Plus className="h-5 w-5" />
              Create New Ticket
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Today's Revenue</p>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold">$2,847</p>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              +12% from yesterday
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Active Tickets</p>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold">8</p>
            <p className="text-xs text-muted-foreground mt-1">
              3 in progress, 5 pending
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Appointments</p>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold">24</p>
            <p className="text-xs text-muted-foreground mt-1">
              16 completed, 8 remaining
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">Staff Available</p>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-bold">4/5</p>
            <p className="text-xs text-muted-foreground mt-1">
              1 on break
            </p>
          </Card>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Recent Tickets</h2>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </div>

          <div className="grid gap-3">
            {MOCK_TICKETS.map((ticket) => (
              <Card
                key={ticket.id}
                className="p-4 hover-elevate active-elevate-2 cursor-pointer"
                onClick={() => handleOpenTicket(ticket.id)}
                data-testid={`card-ticket-${ticket.id}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-medium">{ticket.clientName}</h3>
                      <Badge
                        variant={
                          ticket.status === "completed"
                            ? "default"
                            : ticket.status === "in_progress"
                            ? "secondary"
                            : "outline"
                        }
                        className={
                          ticket.status === "completed"
                            ? "bg-green-500/10 text-green-700 dark:text-green-400"
                            : ticket.status === "in_progress"
                            ? "bg-accent text-accent-foreground"
                            : ""
                        }
                      >
                        {ticket.status === "completed"
                          ? "Completed"
                          : ticket.status === "in_progress"
                          ? "In Progress"
                          : "Pending"}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                      {ticket.services.map((service, idx) => (
                        <span key={idx}>
                          {service}
                          {idx < ticket.services.length - 1 && " •"}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">${ticket.total}</p>
                    <p className="text-sm text-muted-foreground">{ticket.time}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <Card className="p-8 text-center border-2 border-dashed">
          <div className="max-w-md mx-auto">
            <h3 className="text-lg font-semibold mb-2">Quick Actions</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Create a new ticket for walk-ins or existing appointments from
              anywhere in the system
            </p>
            <Button
              size="lg"
              className="gap-2"
              onClick={() => setShowWizard(true)}
              data-testid="button-quick-create"
            >
              <Plus className="h-5 w-5" />
              Create New Ticket
            </Button>
          </div>
        </Card>
      </div>

      <TicketWizard
        open={showWizard}
        onClose={() => setShowWizard(false)}
        onComplete={handleCompleteTicket}
        staffMembers={MOCK_STAFF}
      />
    </div>
  );
}
