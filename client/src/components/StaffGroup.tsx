import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
  ArrowLeft,
} from "lucide-react";
import { TicketService, ServiceStatus } from "./ServiceList";

interface StaffGroupProps {
  staffId: string | null;
  staffName: string | null;
  services: TicketService[];
  onUpdateService: (serviceId: string, updates: Partial<TicketService>) => void;
  onRemoveService: (serviceId: string) => void;
  onRemoveStaff?: (staffId: string) => void;
  onReassignStaff: (serviceIdOrIds: string | string[]) => void;
  onAddServiceToStaff: () => void;
  onEditService?: (serviceIds: string[]) => void;
  onChangeService?: (serviceIds: string[]) => void;
  onDiscountService?: (serviceIds: string[]) => void;
  onDuplicateServices?: (serviceIds: string[]) => void;
  selectedServices?: Set<string>;
  onToggleServiceSelection?: (serviceId: string) => void;
  onClearSelection?: () => void;
  isActive?: boolean;
  onActivate?: () => void;
  totalStaffCount?: number;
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
  onRemoveStaff,
  onReassignStaff,
  onAddServiceToStaff,
  onEditService,
  onChangeService,
  onDiscountService,
  onDuplicateServices,
  selectedServices = new Set(),
  onToggleServiceSelection,
  onClearSelection,
  isActive = false,
  onActivate,
  totalStaffCount = 1,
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
  const allCompleted = services.length > 0 && services.every((s) => s.status === "completed");
  const anyInProgress = services.some((s) => s.status === "in_progress");
  const canStart = services.some((s) => s.status === "not_started" || s.status === "paused");

  // Get overall status for display
  const getOverallStatus = () => {
    if (services.length === 0) return "not_started";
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

  const handleToggleService = (serviceId: string, event: React.MouseEvent) => {
    if (onToggleServiceSelection) {
      onToggleServiceSelection(serviceId);
    }
  };

  const handleStaffOptions = (action: string, status?: ServiceStatus) => {
    switch (action) {
      case "assign":
        // Trigger assign staff for all services in this group
        const allServiceIds = services.map(s => s.id);
        if (allServiceIds.length > 0) {
          onReassignStaff(allServiceIds);
        }
        break;
      case "change_all_status":
        if (status) {
          services.forEach(s => onUpdateService(s.id, { status }));
        }
        break;
      case "reset":
        services.forEach(s => onUpdateService(s.id, { status: "not_started" }));
        break;
      case "remove":
        if (staffId && onRemoveStaff) {
          // Use the remove staff callback if available
          onRemoveStaff(staffId);
        } else {
          // Fallback: just remove services
          services.forEach(s => onRemoveService(s.id));
        }
        break;
    }
  };


  // Determine if we should show activation UI
  const showActivation = totalStaffCount > 1 && staffId;
  const isInactive = Boolean(!isActive && showActivation);
  
  return (
    <Card className={`overflow-hidden transition-all ${
      isActive && showActivation
        ? 'border-l-4 border-l-primary shadow-lg shadow-primary/10 ring-2 ring-primary/20' 
        : staffId 
          ? 'border-l-4 border-l-border' 
          : 'border-l-4 border-l-destructive'
    } ${isInactive ? 'opacity-50 saturate-50 cursor-pointer hover:opacity-60' : ''}`}
    onClick={(e) => {
      // Make inactive staff clickable to activate (only if multiple staff exist)
      if (isInactive && onActivate) {
        const target = e.target as HTMLElement;
        // Don't activate if clicking on buttons or interactive elements
        if (!target.closest('button') && !target.closest('[role="button"]')) {
          onActivate();
        }
      }
    }}
    data-testid={`staff-group-${staffId || 'unassigned'}`}
    >
      {/* Active Staff Indicator - Shows only when active and multiple staff exist */}
      {isActive && showActivation && (
        <div className="bg-gradient-to-r from-primary to-primary/90 px-4 py-1.5 flex items-center justify-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
          <span className="text-xs font-semibold text-white tracking-wide uppercase">
            Adding Services Here
          </span>
          <div className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
        </div>
      )}
      
      {/* Inactive Staff Indicator - Shows click hint */}
      {isInactive && (
        <div className="bg-muted/50 px-4 py-1.5 flex items-center justify-center border-b gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Inactive - Click to Activate
          </span>
          <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />
        </div>
      )}
      
      {/* Staff Header */}
      <div className={`px-4 py-2.5 border-b flex items-center justify-between ${
        isActive && showActivation ? 'bg-primary/5' : 'bg-muted/30'
      }`}>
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
              <div className="flex-1 min-w-0">
                <Button
                  variant="destructive"
                  size="default"
                  className="mb-2"
                  onClick={() => handleStaffOptions("assign")}
                  data-testid="button-assign-staff-primary"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Assign Staff
                </Button>
                <p className="text-xs text-muted-foreground">
                  {services.length} {services.length === 1 ? "service" : "services"} • ${totalAmount.toFixed(2)}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Staff-level Actions - Disabled when inactive */}
        <div className="flex items-center gap-1">
          {!allCompleted && staffId && (
            <Button
              size="icon"
              variant="ghost"
              className="h-9 w-9 rounded-full"
              onClick={handleStaffStatusAction}
              disabled={isInactive}
              data-testid={`button-staff-status-${staffId || "unassigned"}`}
            >
              {anyInProgress ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </Button>
          )}
          
          {/* More Options Dropdown - Disabled when inactive */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="h-9 w-9 rounded-full"
                disabled={isInactive}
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
              
              {/* Change Status Submenu */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger data-testid="submenu-change-status">
                  <Shuffle className="mr-2 h-4 w-4" />
                  Change Status
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem 
                    onClick={() => handleStaffOptions("change_all_status", "not_started")}
                    data-testid="option-status-not-started"
                  >
                    <Circle className="mr-2 h-4 w-4" />
                    Not Started
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleStaffOptions("change_all_status", "in_progress")}
                    data-testid="option-status-in-service"
                  >
                    <Play className="mr-2 h-4 w-4" />
                    In Service
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleStaffOptions("change_all_status", "paused")}
                    data-testid="option-status-pause"
                  >
                    <Pause className="mr-2 h-4 w-4" />
                    Pause
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleStaffOptions("change_all_status", "completed")}
                    data-testid="option-status-done"
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Done
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              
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

      {/* Services List */}
      <div className="divide-y">
        {/* Empty state - Show when staff has no services yet */}
        {services.length === 0 && staffId && (
          <div className="px-4 py-6">
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <ArrowLeft className="h-4 w-4" />
                <span>Click a service to add to {staffName}</span>
              </div>
              <p className="text-xs text-muted-foreground/70">
                Services will be automatically assigned to this staff member
              </p>
            </div>
          </div>
        )}
        
        {services.map((service) => {
          const isSelected = selectedServices.has(service.id);
          
          return (
            <div
              key={service.id}
              className={`px-4 py-3 flex items-center gap-3 transition-colors ${
                isInactive 
                  ? 'cursor-default' 
                  : 'cursor-pointer hover-elevate'
              } ${
                isSelected ? 'bg-primary/10 border-l-4 border-l-primary -ml-px' : ''
              }`}
              onClick={(e) => {
                if (!isInactive) {
                  handleToggleService(service.id, e);
                }
              }}
              data-testid={`service-item-${service.id}`}
            >
              {/* Service Info */}
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm truncate">{service.serviceName}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{service.duration}m</p>
              </div>

              {/* Price */}
              <div className="text-sm font-semibold mr-2">${service.price.toFixed(2)}</div>

              {/* More Options - Click to select and show bulk actions */}
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                disabled={isInactive}
                onClick={(e) => {
                  e.stopPropagation();
                  if (onToggleServiceSelection && !isInactive) {
                    onToggleServiceSelection(service.id);
                  }
                }}
                data-testid={`button-service-options-${service.id}`}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </div>
          );
        })}

        {/* Add Service to this Staff - Hidden on desktop, disabled when inactive */}
        {!isInactive && (
          <div className="px-4 py-3 lg:hidden">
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
        )}
      </div>
    </Card>
  );
}
