import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Play,
  Pause,
  CheckCircle2,
  Trash2,
  UserCircle2,
  Circle,
} from "lucide-react";
import { TicketService, ServiceStatus } from "./ServiceList";

interface StaffGroupProps {
  staffId: string | null;
  staffName: string | null;
  services: TicketService[];
  onUpdateService: (serviceId: string, updates: Partial<TicketService>) => void;
  onRemoveService: (serviceId: string) => void;
  onReassignStaff: (serviceId: string) => void;
  onAddServiceToStaff: () => void;
  onEditService?: (serviceId: string) => void;
}

const STATUS_CONFIG = {
  not_started: {
    label: "Not Started",
    nextStatus: "in_progress" as ServiceStatus,
    action: "Start",
    icon: Circle,
  },
  in_progress: {
    label: "In Progress",
    nextStatus: "paused" as ServiceStatus,
    action: "Pause",
    icon: Pause,
  },
  paused: {
    label: "Paused",
    nextStatus: "in_progress" as ServiceStatus,
    action: "Resume",
    icon: Play,
  },
  completed: {
    label: "Completed",
    nextStatus: "completed" as ServiceStatus,
    action: "Done",
    icon: CheckCircle2,
  },
};

export default function StaffGroup({
  staffId,
  staffName,
  services,
  onUpdateService,
  onRemoveService,
  onReassignStaff,
  onAddServiceToStaff,
  onEditService,
}: StaffGroupProps) {
  const getStaffInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const totalAmount = services.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = services.reduce((sum, s) => sum + s.duration, 0);

  const handleStatusChange = (serviceId: string, currentStatus: ServiceStatus) => {
    const nextStatus = STATUS_CONFIG[currentStatus].nextStatus;
    if (nextStatus !== currentStatus) {
      onUpdateService(serviceId, { status: nextStatus });
    }
  };

  // Determine staff-level status action
  const allCompleted = services.every((s) => s.status === "completed");
  const anyInProgress = services.some((s) => s.status === "in_progress");
  const canStart = services.some((s) => s.status === "not_started" || s.status === "paused");

  const handleStaffStatusAction = () => {
    if (anyInProgress) {
      // Pause all in-progress services
      services
        .filter((s) => s.status === "in_progress")
        .forEach((s) => onUpdateService(s.id, { status: "paused" }));
    } else if (canStart) {
      // Start all not-started or paused services
      services
        .filter((s) => s.status === "not_started" || s.status === "paused")
        .forEach((s) => onUpdateService(s.id, { status: "in_progress" }));
    }
  };

  return (
    <Card className="overflow-hidden border-l-4" style={{
      borderLeftColor: staffId ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'
    }}>
      {/* Staff Header - Simplified */}
      <div className="bg-muted/30 px-4 py-2.5 border-b flex items-center justify-between">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          {staffName ? (
            <>
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-xs">
                  {getStaffInitials(staffName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm truncate">{staffName}</h3>
                <p className="text-xs text-muted-foreground">
                  {services.length} {services.length === 1 ? "service" : "services"} • {totalDuration}m • ${totalAmount.toFixed(2)}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="h-8 w-8 rounded-full bg-muted border border-dashed border-muted-foreground/40 flex items-center justify-center">
                <UserCircle2 className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm">Unassigned</h3>
                <p className="text-xs text-muted-foreground">
                  {services.length} {services.length === 1 ? "service" : "services"} • ${totalAmount.toFixed(2)}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Staff-level Status Control */}
        {!allCompleted && (
          <Button
            size="icon"
            variant="ghost"
            className="h-9 w-9 rounded-full"
            onClick={handleStaffStatusAction}
            data-testid={`button-staff-status-${staffId || "unassigned"}`}
          >
            {anyInProgress ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5" />
            )}
          </Button>
        )}
      </div>

      {/* Services List - Clean and Simple */}
      <div className="divide-y">
        {services.map((service) => {
          const statusConfig = STATUS_CONFIG[service.status];
          const StatusIcon = statusConfig.icon;

          return (
            <div
              key={service.id}
              className="px-4 py-3"
              data-testid={`service-item-${service.id}`}
            >
              {/* Service Name and Status */}
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{service.serviceName}</h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="outline" className="text-xs h-5 px-1.5">
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {statusConfig.label}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{service.duration}m</span>
                  </div>
                </div>
                <div className="text-sm font-semibold">${service.price.toFixed(2)}</div>
              </div>

              {/* Quick Actions - Minimal */}
              <div className="flex items-center gap-2">
                {/* Status Action Button */}
                {service.status !== "completed" && (
                  <Button
                    size="sm"
                    variant="default"
                    className="h-8 flex-1"
                    onClick={() => handleStatusChange(service.id, service.status)}
                    data-testid={`button-status-${service.id}`}
                  >
                    <StatusIcon className="h-3.5 w-3.5 mr-1.5" />
                    <span className="text-xs font-medium">{statusConfig.action}</span>
                  </Button>
                )}

                {/* Reassign Staff */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={() => onReassignStaff(service.id)}
                  data-testid={`button-reassign-${service.id}`}
                >
                  <UserCircle2 className="h-4 w-4" />
                </Button>

                {/* Remove Service */}
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => onRemoveService(service.id)}
                  data-testid={`button-remove-${service.id}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
