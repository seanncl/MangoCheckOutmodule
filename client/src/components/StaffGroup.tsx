import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Play,
  Pause,
  CheckCircle2,
  Edit2,
  Trash2,
  UserCircle2,
  Plus,
  PlayCircle,
  PauseCircle,
  CheckCircle,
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
    icon: Play,
    color: "bg-muted text-muted-foreground",
    buttonVariant: "default" as const,
  },
  in_progress: {
    label: "In Progress",
    nextStatus: "paused" as ServiceStatus,
    action: "Pause",
    icon: Pause,
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    buttonVariant: "secondary" as const,
  },
  paused: {
    label: "Paused",
    nextStatus: "in_progress" as ServiceStatus,
    action: "Resume",
    icon: Play,
    color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
    buttonVariant: "default" as const,
  },
  completed: {
    label: "Completed",
    nextStatus: "completed" as ServiceStatus,
    action: "Done",
    icon: CheckCircle2,
    color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    buttonVariant: "outline" as const,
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

  // Batch actions
  const canStartAll = services.some((s) => s.status === "not_started" || s.status === "paused");
  const canPauseAll = services.some((s) => s.status === "in_progress");
  const canCompleteAll = services.some((s) => s.status !== "completed");

  const handleStartAll = () => {
    services
      .filter((s) => s.status === "not_started" || s.status === "paused")
      .forEach((s) => onUpdateService(s.id, { status: "in_progress" }));
  };

  const handlePauseAll = () => {
    services
      .filter((s) => s.status === "in_progress")
      .forEach((s) => onUpdateService(s.id, { status: "paused" }));
  };

  const handleCompleteAll = () => {
    services
      .filter((s) => s.status !== "completed")
      .forEach((s) => onUpdateService(s.id, { status: "completed" }));
  };

  return (
    <Card className="overflow-hidden">
      {/* Staff Header */}
      <div className="bg-muted/50 p-3 border-b">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {staffName ? (
              <>
                <Avatar className="h-9 w-9 border-2 border-border">
                  <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-sm">
                    {getStaffInitials(staffName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">{staffName}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="secondary" className="text-xs h-5 px-1.5">
                      {services.length} {services.length === 1 ? "service" : "services"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {totalDuration}m • ${totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="h-9 w-9 rounded-full bg-yellow-100 dark:bg-yellow-900/20 border-2 border-dashed border-yellow-600 dark:border-yellow-600 flex items-center justify-center">
                  <UserCircle2 className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm">Unassigned Services</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Badge variant="outline" className="text-xs h-5 px-1.5 border-yellow-600 text-yellow-600 dark:text-yellow-400">
                      {services.length} {services.length === 1 ? "service" : "services"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {totalDuration}m • ${totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Batch Actions */}
          <div className="flex items-center gap-1.5">
            {canStartAll && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2"
                onClick={handleStartAll}
                data-testid={`button-start-all-${staffId || "unassigned"}`}
              >
                <PlayCircle className="h-3.5 w-3.5 mr-1" />
                <span className="text-xs">Start All</span>
              </Button>
            )}
            {canPauseAll && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2"
                onClick={handlePauseAll}
                data-testid={`button-pause-all-${staffId || "unassigned"}`}
              >
                <PauseCircle className="h-3.5 w-3.5 mr-1" />
                <span className="text-xs">Pause All</span>
              </Button>
            )}
            {canCompleteAll && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2"
                onClick={handleCompleteAll}
                data-testid={`button-complete-all-${staffId || "unassigned"}`}
              >
                <CheckCircle className="h-3.5 w-3.5 mr-1" />
                <span className="text-xs">Complete All</span>
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2"
              onClick={onAddServiceToStaff}
              data-testid={`button-add-service-${staffId || "unassigned"}`}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              <span className="text-xs">Add Service</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Services List */}
      <div className="divide-y">
        {services.map((service) => {
          const statusConfig = STATUS_CONFIG[service.status];
          const StatusIcon = statusConfig.icon;

          return (
            <div
              key={service.id}
              className="p-3 hover-elevate transition-colors"
              data-testid={`service-item-${service.id}`}
            >
              <div className="flex items-center justify-between gap-3">
                {/* Service Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-sm truncate">{service.serviceName}</h4>
                    <Badge className={`text-xs h-5 px-1.5 ${statusConfig.color}`}>
                      {statusConfig.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{service.duration}m</span>
                    <span className="font-semibold text-foreground">${service.price.toFixed(2)}</span>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center gap-1.5">
                  {/* Status Action Button */}
                  {service.status !== "completed" && (
                    <Button
                      size="sm"
                      variant={statusConfig.buttonVariant}
                      className="h-8 px-3"
                      onClick={() => handleStatusChange(service.id, service.status)}
                      data-testid={`button-status-${service.id}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5 mr-1.5" />
                      <span className="text-xs font-medium">{statusConfig.action}</span>
                    </Button>
                  )}

                  {/* Reassign/Assign Staff */}
                  <Button
                    size="icon"
                    variant={staffId ? "ghost" : "outline"}
                    className={`h-8 w-8 ${!staffId ? "border-yellow-600 text-yellow-600 dark:text-yellow-400" : ""}`}
                    onClick={() => onReassignStaff(service.id)}
                    data-testid={`button-reassign-${service.id}`}
                  >
                    <UserCircle2 className="h-4 w-4" />
                  </Button>

                  {/* Edit Service */}
                  {onEditService && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => onEditService(service.id)}
                      data-testid={`button-edit-${service.id}`}
                    >
                      <Edit2 className="h-4 w-4" />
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
            </div>
          );
        })}
      </div>
    </Card>
  );
}
