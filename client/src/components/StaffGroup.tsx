import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Play,
  Pause,
  CheckCircle2,
  Trash2,
  UserCircle2,
  Circle,
  Plus,
  MoreVertical,
  RefreshCw,
  Percent,
  DollarSign,
  RotateCcw,
  UserPlus,
  Shuffle,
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
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());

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

  const handleToggleService = (serviceId: string) => {
    const newSelected = new Set(selectedServices);
    if (newSelected.has(serviceId)) {
      newSelected.delete(serviceId);
    } else {
      newSelected.add(serviceId);
    }
    setSelectedServices(newSelected);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedServices(new Set(services.map(s => s.id)));
    } else {
      setSelectedServices(new Set());
    }
  };

  const handleBulkAction = (action: string) => {
    const selectedServiceIds = Array.from(selectedServices);
    
    switch (action) {
      case "reassign":
        // For bulk reassign, trigger reassignment for the first service
        // The reassignment dialog will handle applying to all selected services
        // Note: This is a limitation - ideally we'd support multi-service reassignment
        if (selectedServiceIds.length > 0) {
          onReassignStaff(selectedServiceIds[0]);
          // Keep selection so user knows which services are affected
        }
        break;
      case "remove":
        selectedServiceIds.forEach(id => onRemoveService(id));
        setSelectedServices(new Set());
        break;
      case "complete":
        selectedServiceIds.forEach(id => onUpdateService(id, { status: "completed" }));
        setSelectedServices(new Set());
        break;
      case "start":
        selectedServiceIds.forEach(id => onUpdateService(id, { status: "in_progress" }));
        setSelectedServices(new Set());
        break;
    }
  };

  const handleStaffOptions = (action: string) => {
    switch (action) {
      case "assign":
        // Trigger assign staff for first service (will apply to all in this group)
        if (services.length > 0) {
          onReassignStaff(services[0].id);
        }
        break;
      case "change_status":
        handleStaffStatusAction();
        break;
      case "reset":
        services.forEach(s => onUpdateService(s.id, { status: "not_started" }));
        break;
      case "remove":
        services.forEach(s => onRemoveService(s.id));
        break;
    }
  };

  const allSelected = selectedServices.size === services.length && services.length > 0;
  const someSelected = selectedServices.size > 0 && selectedServices.size < services.length;

  return (
    <Card className={`overflow-hidden border-l-4 ${
      staffId ? 'border-l-primary' : 'border-l-destructive'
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
              <div className="h-8 w-8 rounded-full bg-destructive/10 border-2 border-dashed border-destructive/40 flex items-center justify-center">
                <UserCircle2 className="h-4 w-4 text-destructive" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm">Unassigned</h3>
                  <Badge variant="destructive" className="text-xs h-5 px-2 animate-pulse">
                    Assign Staff
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {services.length} {services.length === 1 ? "service" : "services"} • ${totalAmount.toFixed(2)}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Staff-level Actions */}
        <div className="flex items-center gap-1">
          {!allCompleted && staffId && (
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
          
          {/* More Options Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="h-9 w-9 rounded-full"
                data-testid={`button-staff-options-${staffId || "unassigned"}`}
              >
                <MoreVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {!staffId && (
                <>
                  <DropdownMenuItem 
                    onClick={() => handleStaffOptions("assign")}
                    data-testid="option-assign-staff"
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Assign Staff
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              {staffId && !allCompleted && (
                <DropdownMenuItem 
                  onClick={() => handleStaffOptions("change_status")}
                  data-testid="option-change-status"
                >
                  <Shuffle className="mr-2 h-4 w-4" />
                  {anyInProgress ? "Pause All" : "Start All"}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem 
                onClick={() => handleStaffOptions("reset")}
                data-testid="option-reset-items"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset Items
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => handleStaffOptions("remove")}
                className="text-destructive"
                data-testid="option-remove-staff"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Remove {staffId ? "Staff" : "All"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Bulk Actions Toolbar */}
      {selectedServices.size > 0 && (
        <div className="bg-primary/10 border-b px-4 py-2 flex items-center justify-between">
          <span className="text-sm font-medium">
            {selectedServices.size} selected
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkAction("reassign")}
              data-testid="button-bulk-reassign"
            >
              <UserCircle2 className="h-3.5 w-3.5 mr-1.5" />
              Reassign
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkAction("start")}
              data-testid="button-bulk-start"
            >
              <Play className="h-3.5 w-3.5 mr-1.5" />
              Start
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-destructive hover:text-destructive"
              onClick={() => handleBulkAction("remove")}
              data-testid="button-bulk-remove"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1.5" />
              Remove
            </Button>
          </div>
        </div>
      )}

      {/* Services List */}
      <div className="divide-y">
        {/* Select All Row */}
        {services.length > 1 && (
          <div className="px-4 py-2 bg-muted/20 flex items-center gap-3">
            <Checkbox
              checked={allSelected}
              onCheckedChange={handleSelectAll}
              className={someSelected ? "data-[state=checked]:bg-primary/50" : ""}
              data-testid="checkbox-select-all"
            />
            <span className="text-xs text-muted-foreground">
              Select all services
            </span>
          </div>
        )}

        {services.map((service) => {
          const isSelected = selectedServices.has(service.id);
          
          return (
            <div
              key={service.id}
              className={`px-4 py-3 flex items-center gap-3 ${isSelected ? 'bg-primary/5' : ''}`}
              data-testid={`service-item-${service.id}`}
            >
              {/* Checkbox */}
              <Checkbox
                checked={isSelected}
                onCheckedChange={() => handleToggleService(service.id)}
                data-testid={`checkbox-service-${service.id}`}
              />

              {/* Service Info */}
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm truncate">{service.serviceName}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{service.duration}m</p>
              </div>

              {/* Price */}
              <div className="text-sm font-semibold mr-2">${service.price.toFixed(2)}</div>

              {/* More Options */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    data-testid={`button-service-options-${service.id}`}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem 
                    onClick={() => onReassignStaff(service.id)}
                    data-testid={`option-reassign-${service.id}`}
                  >
                    <UserCircle2 className="mr-2 h-4 w-4" />
                    Reassign Staff
                  </DropdownMenuItem>
                  {onEditService && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => onEditService(service.id)}
                        data-testid={`option-edit-price-${service.id}`}
                      >
                        <DollarSign className="mr-2 h-4 w-4" />
                        Edit Price
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => onRemoveService(service.id)}
                    className="text-destructive"
                    data-testid={`option-remove-${service.id}`}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove Service
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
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
