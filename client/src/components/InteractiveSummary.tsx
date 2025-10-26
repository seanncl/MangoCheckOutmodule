import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, UserPlus, Trash2, Play, Pause, CheckCircle2, Circle } from "lucide-react";
import { TicketService, ServiceStatus } from "./ServiceList";
import { Client } from "./ClientSelector";
import { StaffMember } from "./ServiceGrid";

interface InteractiveSummaryProps {
  selectedClient: Client | null;
  services: TicketService[];
  staffMembers: StaffMember[];
  subtotal: number;
  tax: number;
  total: number;
  onCheckout: () => void;
  onAddClient: () => void;
  onUpdateService: (serviceId: string, updates: Partial<TicketService>) => void;
  onRemoveService: (serviceId: string) => void;
  onReassignStaff?: (serviceId: string) => void;
}

const STATUS_CONFIG = {
  not_started: {
    label: "Not Started",
    icon: Circle,
    color: "text-muted-foreground",
  },
  in_progress: {
    label: "In Progress",
    icon: Play,
    color: "text-blue-600 dark:text-blue-400",
  },
  paused: {
    label: "Paused",
    icon: Pause,
    color: "text-yellow-600 dark:text-yellow-400",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    color: "text-green-600 dark:text-green-400",
  },
};

export default function InteractiveSummary({
  selectedClient,
  services,
  staffMembers,
  subtotal,
  tax,
  total,
  onCheckout,
  onAddClient,
  onUpdateService,
  onRemoveService,
  onReassignStaff,
}: InteractiveSummaryProps) {
  const [expandedServices, setExpandedServices] = useState<Set<string>>(new Set());

  const toggleServiceExpanded = (serviceId: string) => {
    const newExpanded = new Set(expandedServices);
    if (newExpanded.has(serviceId)) {
      newExpanded.delete(serviceId);
    } else {
      newExpanded.add(serviceId);
    }
    setExpandedServices(newExpanded);
  };

  const getStaffInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusBadge = (status: ServiceStatus) => {
    const config = STATUS_CONFIG[status];
    const Icon = config.icon;
    return (
      <Badge variant="outline" className="h-6 text-xs">
        <Icon className={`h-3 w-3 mr-1 ${config.color}`} />
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Client Section */}
      <Card
        className="p-4 mb-4 hover-elevate active-elevate-2 cursor-pointer"
        onClick={onAddClient}
        data-testid="card-add-client"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-base">
              {selectedClient
                ? `${selectedClient.firstName} ${selectedClient.lastName}`
                : "Add client"}
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              {selectedClient
                ? selectedClient.phone || selectedClient.email
                : "Leave empty for walk-ins"}
            </p>
          </div>
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <UserPlus className="h-5 w-5 text-primary" />
          </div>
        </div>
      </Card>

      {/* Services List */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-2">
        {services.map((service) => {
          const isExpanded = expandedServices.has(service.id);
          const statusConfig = STATUS_CONFIG[service.status];
          const StatusIcon = statusConfig.icon;

          return (
            <Card
              key={service.id}
              className="p-3 border-l-4 border-l-primary"
              data-testid={`summary-service-${service.id}`}
            >
              {/* Service Header */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1">
                  <h4 className="font-medium text-base">{service.serviceName}</h4>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-sm text-muted-foreground">
                      {service.duration}min
                    </span>
                    {service.staffName && (
                      <>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-sm text-muted-foreground">
                          {service.staffName}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-base">${service.price}</span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        data-testid={`button-service-menu-${service.id}`}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => toggleServiceExpanded(service.id)}
                        data-testid={`button-edit-${service.id}`}
                      >
                        {isExpanded ? "Hide Details" : "Edit Details"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => onRemoveService(service.id)}
                        data-testid={`button-remove-${service.id}`}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Remove
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Service Status Badge */}
              <div className="mb-2">
                {getStatusBadge(service.status)}
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="mt-3 pt-3 border-t space-y-3">
                  {/* Status Selector */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      Status
                    </label>
                    <Select
                      value={service.status}
                      onValueChange={(value: ServiceStatus) =>
                        onUpdateService(service.id, { status: value })
                      }
                    >
                      <SelectTrigger className="h-9" data-testid={`select-status-${service.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="not_started">
                          <div className="flex items-center gap-2">
                            <Circle className="h-4 w-4 text-muted-foreground" />
                            Not Started
                          </div>
                        </SelectItem>
                        <SelectItem value="in_progress">
                          <div className="flex items-center gap-2">
                            <Play className="h-4 w-4 text-blue-600" />
                            In Progress
                          </div>
                        </SelectItem>
                        <SelectItem value="paused">
                          <div className="flex items-center gap-2">
                            <Pause className="h-4 w-4 text-yellow-600" />
                            Paused
                          </div>
                        </SelectItem>
                        <SelectItem value="completed">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                            Completed
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Staff Selector */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      Staff Member
                    </label>
                    {onReassignStaff ? (
                      <Button
                        variant="outline"
                        className="w-full h-9 justify-start"
                        onClick={() => onReassignStaff(service.id)}
                        data-testid={`button-reassign-staff-${service.id}`}
                      >
                        {service.staffName ? (
                          <div className="flex items-center gap-2">
                            <Avatar className="h-5 w-5">
                              <AvatarFallback className="text-xs">
                                {getStaffInitials(service.staffName)}
                              </AvatarFallback>
                            </Avatar>
                            <span>{service.staffName}</span>
                          </div>
                        ) : (
                          <span>Select staff member...</span>
                        )}
                      </Button>
                    ) : (
                      <Select
                        value={service.staffId || ""}
                        onValueChange={(value) =>
                          onUpdateService(service.id, {
                            staffId: value,
                            staffName: staffMembers.find((s) => s.id === value)?.name,
                          })
                        }
                      >
                        <SelectTrigger className="h-9" data-testid={`select-staff-${service.id}`}>
                          <SelectValue placeholder="Unassigned" />
                        </SelectTrigger>
                        <SelectContent>
                          {staffMembers.map((staff) => (
                            <SelectItem key={staff.id} value={staff.id}>
                              <div className="flex items-center gap-2">
                                <Avatar className="h-5 w-5">
                                  <AvatarFallback className="text-xs">
                                    {getStaffInitials(staff.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <span>{staff.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
              )}
            </Card>
          );
        })}

        {services.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No services added yet</p>
          </div>
        )}
      </div>

      {/* Summary Section */}
      {services.length > 0 && (
        <>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium" data-testid="text-summary-subtotal">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax</span>
              <span className="font-medium" data-testid="text-summary-tax">
                ${tax.toFixed(2)}
              </span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between">
              <span className="font-semibold text-base">Total</span>
              <span className="font-bold text-xl" data-testid="text-summary-total">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>

          <Separator className="mb-4" />

          {/* To Pay Section */}
          <div className="flex justify-between items-center mb-4">
            <span className="font-semibold text-base">To pay</span>
            <span className="font-bold text-xl" data-testid="text-to-pay">
              ${total.toFixed(2)}
            </span>
          </div>

          {/* Payment Button */}
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0"
              data-testid="button-more-options"
            >
              <MoreVertical className="h-5 w-5" />
            </Button>
            <Button
              className="flex-1 h-12 text-base bg-foreground text-background hover:bg-foreground/90"
              onClick={onCheckout}
              disabled={total <= 0}
              data-testid="button-continue-payment"
            >
              Continue to payment
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
