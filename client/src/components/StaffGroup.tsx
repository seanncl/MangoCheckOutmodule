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
  Edit3,
  Plus,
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
    icon: Circle,
  },
  in_progress: {
    label: "In Progress",
    icon: Play,
  },
  paused: {
    label: "Paused",
    icon: Pause,
  },
  completed: {
    label: "Completed",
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

  // Determine staff-level status
  const allCompleted = services.every((s) => s.status === "completed");
  const anyInProgress = services.some((s) => s.status === "in_progress");
  const canStart = services.some((s) => s.status === "not_started" || s.status === "paused");

  // Get overall status for display
  const getOverallStatus = () => {
    if (allCompleted) return "completed";
    if (anyInProgress) return "in_progress";
    const anyPaused = services.some((s) => s.status === "paused");
    if (anyPaused) return "paused";
    return "not_started";
  };

  const overallStatus = getOverallStatus();
  const statusConfig = STATUS_CONFIG[overallStatus];
  const StatusIcon = statusConfig.icon;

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
    <Card className={`overflow-hidden border-l-4 ${
      staffId ? 'border-l-primary' : 'border-l-muted-foreground'
    }`}>
      {/* Staff Header */}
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
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="outline" className="text-xs h-5 px-1.5">
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {statusConfig.label}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {services.length} {services.length === 1 ? "service" : "services"} • {totalDuration}m • ${totalAmount.toFixed(2)}
                  </span>
                </div>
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

      {/* Services List - Simplified */}
      <div className="divide-y">
        {services.map((service) => {
          return (
            <div
              key={service.id}
              className="px-4 py-3 flex items-center justify-between gap-3"
              data-testid={`service-item-${service.id}`}
            >
              {/* Service Info */}
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm truncate">{service.serviceName}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{service.duration}m</p>
              </div>

              {/* Price */}
              <div className="text-sm font-semibold mr-2">${service.price.toFixed(2)}</div>

              {/* Actions - Prominent */}
              <div className="flex items-center gap-2">
                {/* Reassign Staff - More Prominent */}
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-3"
                  onClick={() => onReassignStaff(service.id)}
                  data-testid={`button-reassign-${service.id}`}
                >
                  <UserCircle2 className="h-3.5 w-3.5 mr-1.5" />
                  <span className="text-xs">Staff</span>
                </Button>

                {/* Edit Price/Discount */}
                {onEditService && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={() => onEditService(service.id)}
                    data-testid={`button-edit-${service.id}`}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                )}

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

        {/* Add Service to this Staff */}
        <div className="px-4 py-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center"
            onClick={onAddServiceToStaff}
            data-testid={`button-add-service-${staffId || "unassigned"}`}
          >
            <Plus className="h-3.5 w-3.5 mr-1.5" />
            <span className="text-xs">Add Service</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
