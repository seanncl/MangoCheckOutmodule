import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserPlus, MoreVertical, Percent, DollarSign } from "lucide-react";
import { TicketService, ServiceStatus } from "./ServiceList";
import ClientSelector, { Client } from "./ClientSelector";
import { StaffMember } from "./ServiceGrid";
import StaffGroup from "./StaffGroup";
import { BulkActionsPopup } from "./BulkActionsPopup";

interface InteractiveSummaryProps {
  selectedClient: Client | null;
  services: TicketService[];
  staffMembers: StaffMember[];
  subtotal: number;
  tax: number;
  total: number;
  onCheckout: () => void;
  onSelectClient: (client: Client | null) => void;
  onCreateClient: (client: Partial<Client>) => void;
  onUpdateService: (serviceId: string, updates: Partial<TicketService>) => void;
  onRemoveService: (serviceId: string) => void;
  onRemoveStaff?: (staffId: string) => void;
  onReassignStaff?: (serviceIdOrIds: string | string[]) => void;
  onAddServiceToStaff?: (staffId: string, staffName: string) => void;
  onAddStaff?: (staffId: string, staffName: string) => void;
  activeStaffId?: string | null;
  onSetActiveStaff?: (staffId: string | null) => void;
  assignedStaffIds?: Set<string>;
  currentTab?: "services" | "staff";
}

export default function InteractiveSummary({
  selectedClient,
  services,
  staffMembers,
  subtotal,
  tax,
  total,
  onCheckout,
  onSelectClient,
  onCreateClient,
  onUpdateService,
  onRemoveService,
  onRemoveStaff,
  onReassignStaff,
  onAddServiceToStaff,
  onAddStaff,
  activeStaffId,
  onSetActiveStaff,
  assignedStaffIds = new Set(),
  currentTab = "services",
}: InteractiveSummaryProps) {
  const [showClientSelector, setShowClientSelector] = useState(false);
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());

  // Group services by staff member
  const groupedServices = useMemo(() => {
    const groups = new Map<string | null, TicketService[]>();

    services.forEach((service) => {
      const key = service.staffId || null;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(service);
    });

    return groups;
  }, [services]);

  // Include assigned staff with no services
  const allGroups = useMemo(() => {
    const entries = Array.from(groupedServices.entries());
    
    // Add empty groups for assigned staff without services
    const emptyStaffGroups: Array<[string | null, TicketService[]]> = Array.from(assignedStaffIds)
      .filter(staffId => !groupedServices.has(staffId))
      .map(staffId => [staffId, []]);
    
    return [...entries, ...emptyStaffGroups];
  }, [groupedServices, assignedStaffIds]);

  // Sort groups: inactive staff first (alphabetically), active staff at bottom, unassigned last
  const sortedGroups = useMemo(() => {
    return allGroups.sort((a, b) => {
      const [keyA, servicesA] = a;
      const [keyB, servicesB] = b;

      // Unassigned goes last
      if (keyA === null) return 1;
      if (keyB === null) return -1;

      // Active staff goes to the bottom (just before unassigned)
      const isActiveA = keyA === activeStaffId;
      const isActiveB = keyB === activeStaffId;
      
      if (isActiveA && !isActiveB) return 1; // A is active, goes after B
      if (!isActiveA && isActiveB) return -1; // B is active, goes after A

      // Both active or both inactive: sort alphabetically by staff name
      const nameA = servicesA[0]?.staffName || staffMembers.find(s => s.id === keyA)?.name || "";
      const nameB = servicesB[0]?.staffName || staffMembers.find(s => s.id === keyB)?.name || "";
      return nameA.localeCompare(nameB);
    });
  }, [allGroups, staffMembers, activeStaffId]);

  const handleAddServiceToStaff = (staffId: string | null, staffName: string | null) => {
    if (onAddServiceToStaff) {
      // Pass actual staff context - for assigned staff (pre-select them)
      // For unassigned, pass empty to indicate no pre-selection
      if (staffId) {
        // Ensure we have staff name by looking up in staffMembers if needed
        const resolvedStaffName = staffName || staffMembers.find(s => s.id === staffId)?.name || "";
        if (resolvedStaffName) {
          onAddServiceToStaff(staffId, resolvedStaffName);
        } else {
          // Fallback if name not found
          onAddServiceToStaff("", "");
        }
      } else {
        // Unassigned - switch to services tab without pre-selection
        onAddServiceToStaff("", "");
      }
    }
  };

  const handleToggleServiceSelection = (serviceId: string) => {
    setSelectedServices(prev => {
      const newSet = new Set(prev);
      if (newSet.has(serviceId)) {
        newSet.delete(serviceId);
      } else {
        newSet.add(serviceId);
      }
      return newSet;
    });
  };

  const handleClearSelection = () => {
    setSelectedServices(new Set());
  };

  // Extract bulk action handlers for reuse
  const handleEditServicePrice = (serviceIds: string[]) => {
    console.log(`Editing price for ${serviceIds.length} service(s):`, serviceIds);
    // TODO: Open price input modal and apply to all serviceIds
  };

  const handleChangeServiceType = (serviceIds: string[]) => {
    console.log(`Changing ${serviceIds.length} service(s):`, serviceIds);
    // TODO: Open service selector and replace all serviceIds with chosen service
  };

  const handleDiscountService = (serviceIds: string[]) => {
    console.log(`Adding discount to ${serviceIds.length} service(s):`, serviceIds);
    // TODO: Open discount modal and apply to all serviceIds
  };

  const handleDuplicateServices = (serviceIds: string[]) => {
    console.log(`Duplicating ${serviceIds.length} service(s):`, serviceIds);
    // TODO: Find each service and create a copy
    // serviceIds.forEach(id => {
    //   const service = services.find(s => s.id === id);
    //   if (service) {
    //     const duplicate = { ...service, id: generateId() };
    //     addService(duplicate);
    //   }
    // });
  };

  const handleReassignServices = (serviceIdOrIds: string | string[]) => {
    const serviceIds = Array.isArray(serviceIdOrIds) ? serviceIdOrIds : [serviceIdOrIds];
    console.log(`Reassigning ${serviceIds.length} service(s):`, serviceIds);
    // Pass all service IDs to parent for reassignment
    if (serviceIds.length > 0 && onReassignStaff) {
      onReassignStaff(serviceIds);
    }
  };

  const handleBulkAction = (action: string, statusValue?: ServiceStatus) => {
    const selectedServiceIds = Array.from(selectedServices);
    
    // All bulk actions - delegate to handlers
    switch (action) {
      case "reassign":
        if (selectedServiceIds.length > 0) {
          handleReassignServices(selectedServiceIds);
          handleClearSelection();
        }
        break;
      case "change_item":
        if (selectedServiceIds.length > 0) {
          handleChangeServiceType(selectedServiceIds);
          handleClearSelection();
        }
        break;
      case "change_price":
        if (selectedServiceIds.length > 0) {
          handleEditServicePrice(selectedServiceIds);
          handleClearSelection();
        }
        break;
      case "discount":
        if (selectedServiceIds.length > 0) {
          handleDiscountService(selectedServiceIds);
          handleClearSelection();
        }
        break;
      case "duplicate":
        if (selectedServiceIds.length > 0) {
          handleDuplicateServices(selectedServiceIds);
          handleClearSelection();
        }
        break;
      case "remove":
        selectedServiceIds.forEach(id => onRemoveService(id));
        handleClearSelection();
        break;
      case "change_status":
        if (statusValue) {
          selectedServiceIds.forEach(id => onUpdateService(id, { status: statusValue }));
          handleClearSelection();
        }
        break;
      default:
        console.log(`Unknown bulk action ${action} for ${selectedServiceIds.length} services`);
        handleClearSelection();
    }
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Client Section */}
      <div className="mb-4 flex-shrink-0">
        {!selectedClient && !showClientSelector ? (
          <Card
            className="p-4 hover-elevate active-elevate-2 cursor-pointer"
            onClick={() => setShowClientSelector(true)}
            data-testid="card-add-client"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-base">Add client</h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Leave empty for walk-ins
                </p>
              </div>
              <UserPlus className="h-5 w-5 text-muted-foreground" />
            </div>
          </Card>
        ) : (
          <ClientSelector
            selectedClient={selectedClient}
            onSelectClient={(client) => {
              onSelectClient(client);
              setShowClientSelector(false);
            }}
            onCreateClient={(newClient) => {
              onCreateClient(newClient);
              setShowClientSelector(false);
            }}
            inDialog={true}
          />
        )}
      </div>

      {/* Services Section - Grouped by Staff - with padding at bottom for fixed summary */}
      <div className="flex-1 overflow-y-auto space-y-3 pb-[300px]">
        {services.length === 0 && assignedStaffIds.size === 0 ? (
          <Card className="p-8 text-center">
            {currentTab === "staff" ? (
              <>
                <p className="text-sm text-muted-foreground">Select a staff member</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Click on any staff to add them to the ticket
                </p>
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">No services added yet</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Click services to add them to the ticket
                </p>
              </>
            )}
          </Card>
        ) : (
          <>
            {sortedGroups.map(([staffId, staffServices]) => {
              // Resolve staff name from services or lookup in staffMembers
              const staffName = staffId
                ? staffServices[0]?.staffName || staffMembers.find(s => s.id === staffId)?.name || null
                : null;
              return (
                <StaffGroup
                  key={staffId || "unassigned"}
                  staffId={staffId}
                  staffName={staffName}
                  services={staffServices}
                  onUpdateService={onUpdateService}
                  onRemoveService={onRemoveService}
                  onRemoveStaff={onRemoveStaff}
                  onReassignStaff={handleReassignServices}
                  onAddServiceToStaff={() =>
                    handleAddServiceToStaff(staffId, staffName)
                  }
                  onEditService={handleEditServicePrice}
                  onChangeService={handleChangeServiceType}
                  onDiscountService={handleDiscountService}
                  onDuplicateServices={handleDuplicateServices}
                  selectedServices={selectedServices}
                  onToggleServiceSelection={handleToggleServiceSelection}
                  onClearSelection={handleClearSelection}
                  isActive={staffId === activeStaffId}
                  onActivate={staffId && onSetActiveStaff ? () => onSetActiveStaff(staffId) : undefined}
                  totalStaffCount={assignedStaffIds.size}
                />
              );
            })}
          </>
        )}
      </div>

      {/* Centralized Bulk Actions Popup - Only one instance */}
      {selectedServices.size > 0 && (
        <BulkActionsPopup
          selectedCount={selectedServices.size}
          onReset={handleClearSelection}
          onAction={handleBulkAction}
        />
      )}

      {/* Totals Section - Redesigned - Fixed at bottom */}
      <div className="absolute bottom-0 left-0 right-0 bg-background border-t pt-4 pb-4 space-y-4">
        {/* Breakdown */}
        <div className="space-y-3 px-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Service Charge</span>
            <span className="text-muted-foreground" data-testid="text-service-charge">
              ${(subtotal * 0.03).toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-muted-foreground" data-testid="text-subtotal">
              ${subtotal.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax</span>
            <span className="text-muted-foreground" data-testid="text-tax">
              ${tax.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between pt-2">
            <span className="font-semibold text-base">Total</span>
            <span className="font-bold text-xl" data-testid="text-total">
              ${total.toFixed(2)}
            </span>
          </div>
        </div>

        <Separator />

        {/* To Pay Section */}
        <div className="space-y-3">
          <div className="flex justify-between items-center px-1">
            <span className="font-semibold text-lg">To pay</span>
            <span className="font-bold text-2xl" data-testid="text-to-pay">
              ${total.toFixed(2)}
            </span>
          </div>

          {/* Payment Action */}
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-14 w-14 rounded-2xl flex-shrink-0"
                  data-testid="button-payment-options"
                >
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem data-testid="option-add-discount">
                  <Percent className="mr-2 h-4 w-4" />
                  Add Discount
                </DropdownMenuItem>
                <DropdownMenuItem data-testid="option-add-tip">
                  <DollarSign className="mr-2 h-4 w-4" />
                  Add Tip
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              className="flex-1 h-14 text-base font-semibold rounded-2xl"
              onClick={onCheckout}
              disabled={services.length === 0}
              data-testid="button-checkout"
            >
              Continue to Payment
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
