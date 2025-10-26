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
} from "lucide-react";
import { TicketService, ServiceStatus } from "./ServiceList";

interface StaffGroupProps {
  staffId: string | null;
  staffName: string | null;
  services: TicketService[];
  onUpdateService: (serviceId: string, updates: Partial<TicketService>) => void;
  onRemoveService: (serviceId: string) => void;
  onReassignStaff: (serviceIds: string[]) => void;
  onAddServiceToStaff: () => void;
  onEditService?: (serviceIds: string[]) => void;
  onChangeService?: (serviceIds: string[]) => void;
  onDiscountService?: (serviceIds: string[]) => void;
  onDuplicateServices?: (serviceIds: string[]) => void;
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
  onChangeService,
  onDiscountService,
  onDuplicateServices,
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

  const handleToggleService = (serviceId: string, event: React.MouseEvent) => {
    // Don't toggle if clicking on the dropdown menu button
    const target = event.target as HTMLElement;
    if (target.closest('[data-dropdown-trigger]')) {
      return;
    }

    const newSelected = new Set(selectedServices);
    if (newSelected.has(serviceId)) {
      newSelected.delete(serviceId);
    } else {
      newSelected.add(serviceId);
    }
    setSelectedServices(newSelected);
  };

  const handleBulkAction = (action: string, statusValue?: ServiceStatus) => {
    const selectedServiceIds = Array.from(selectedServices);
    
    switch (action) {
      case "reassign":
        // Opens staff selector - applies to ALL selected services
        if (selectedServiceIds.length > 0) {
          onReassignStaff(selectedServiceIds);
          setSelectedServices(new Set());
        }
        break;
      case "change_item":
        // Opens service selector - applies to ALL selected services
        if (selectedServiceIds.length > 0 && onChangeService) {
          onChangeService(selectedServiceIds);
          setSelectedServices(new Set());
        }
        break;
      case "change_price":
        // Opens price input dialog - applies to ALL selected services
        if (selectedServiceIds.length > 0 && onEditService) {
          onEditService(selectedServiceIds);
          setSelectedServices(new Set());
        }
        break;
      case "discount":
        // Opens discount dialog - applies to ALL selected services
        if (selectedServiceIds.length > 0 && onDiscountService) {
          onDiscountService(selectedServiceIds);
          setSelectedServices(new Set());
        }
        break;
      case "duplicate":
        // Duplicates all selected services immediately
        if (onDuplicateServices) {
          onDuplicateServices(selectedServiceIds);
          setSelectedServices(new Set());
        }
        break;
      case "remove":
        // Removes all selected services immediately
        selectedServiceIds.forEach(id => onRemoveService(id));
        setSelectedServices(new Set());
        break;
      case "change_status":
        // Applies status to all selected services immediately
        if (statusValue) {
          selectedServiceIds.forEach(id => onUpdateService(id, { status: statusValue }));
          setSelectedServices(new Set());
        }
        break;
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
        services.forEach(s => onRemoveService(s.id));
        break;
    }
  };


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

      {/* Bulk Actions Toolbar */}
      {selectedServices.size > 0 && (
        <div className="bg-primary/10 border-b px-4 py-2 flex items-center justify-between">
          <span className="text-sm font-medium">
            {selectedServices.size} selected
          </span>
          <div className="flex items-center gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  data-testid="button-bulk-actions"
                >
                  Actions
                  <MoreVertical className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem 
                  onClick={() => handleBulkAction("reassign")}
                  data-testid="bulk-option-reassign"
                >
                  <UserCircle2 className="mr-2 h-4 w-4" />
                  Reassign Staff
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleBulkAction("change_item")}
                  data-testid="bulk-option-change-item"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Change Item
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleBulkAction("change_price")}
                  data-testid="bulk-option-change-price"
                >
                  <DollarSign className="mr-2 h-4 w-4" />
                  Change Price
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleBulkAction("discount")}
                  data-testid="bulk-option-discount"
                >
                  <Percent className="mr-2 h-4 w-4" />
                  Discount Item
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                
                {/* Change Status Submenu for Bulk */}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger data-testid="bulk-submenu-change-status">
                    <Shuffle className="mr-2 h-4 w-4" />
                    Change Status
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction("change_status", "not_started")}
                      data-testid="bulk-status-not-started"
                    >
                      <Circle className="mr-2 h-4 w-4" />
                      Not Started
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction("change_status", "in_progress")}
                      data-testid="bulk-status-in-service"
                    >
                      <Play className="mr-2 h-4 w-4" />
                      In Service
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction("change_status", "paused")}
                      data-testid="bulk-status-pause"
                    >
                      <Pause className="mr-2 h-4 w-4" />
                      Pause
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleBulkAction("change_status", "completed")}
                      data-testid="bulk-status-done"
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Done
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => handleBulkAction("duplicate")}
                  data-testid="bulk-option-duplicate"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Duplicate Services
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => handleBulkAction("remove")}
                  className="text-destructive"
                  data-testid="bulk-option-remove"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}

      {/* Services List */}
      <div className="divide-y">
        {services.map((service) => {
          const isSelected = selectedServices.has(service.id);
          
          return (
            <div
              key={service.id}
              className={`px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors hover-elevate ${
                isSelected ? 'bg-primary/10 border-l-4 border-l-primary -ml-px' : ''
              }`}
              onClick={(e) => handleToggleService(service.id, e)}
              data-testid={`service-item-${service.id}`}
            >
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
                    data-dropdown-trigger="true"
                    data-testid={`button-service-options-${service.id}`}
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem 
                    onClick={() => onReassignStaff([service.id])}
                    data-testid={`option-reassign-${service.id}`}
                  >
                    <UserCircle2 className="mr-2 h-4 w-4" />
                    Reassign Staff
                  </DropdownMenuItem>
                  {onChangeService && (
                    <DropdownMenuItem 
                      onClick={() => onChangeService([service.id])}
                      data-testid={`option-change-item-${service.id}`}
                    >
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Change Item
                    </DropdownMenuItem>
                  )}
                  {onEditService && (
                    <DropdownMenuItem 
                      onClick={() => onEditService([service.id])}
                      data-testid={`option-change-price-${service.id}`}
                    >
                      <DollarSign className="mr-2 h-4 w-4" />
                      Change Price
                    </DropdownMenuItem>
                  )}
                  {onDiscountService && (
                    <DropdownMenuItem 
                      onClick={() => onDiscountService([service.id])}
                      data-testid={`option-discount-${service.id}`}
                    >
                      <Percent className="mr-2 h-4 w-4" />
                      Discount Item
                    </DropdownMenuItem>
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
