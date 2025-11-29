import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import ClientSelector, { Client } from "./ClientSelector";
import ServiceGrid, { Service } from "./ServiceGrid";
import ServiceList, { TicketService, StaffMember } from "./ServiceList";
import ServiceListGrouped from "./ServiceListGrouped";
import CheckoutSummary from "./CheckoutSummary";
import SimplifiedSummary from "./SimplifiedSummary";
import InteractiveSummary from "./InteractiveSummary";
import PaymentModal from "./PaymentModal";
import QuickActions from "./QuickActions";
import FullPageServiceSelector, { CategoryList } from "./FullPageServiceSelector";
import StaffGridView from "./StaffGridView";
import SplitTicketDialog from "./SplitTicketDialog";
import MergeTicketsDialog, { OpenTicket } from "./MergeTicketsDialog";
import RewardPointsRedemption from "./RewardPointsRedemption";
import CouponEntry from "./CouponEntry";
import GiftCardEntry from "./GiftCardEntry";
import ServicePackages from "./ServicePackages";
import ProductSales from "./ProductSales";
import PurchaseHistory from "./PurchaseHistory";
import ReceiptPreview from "./ReceiptPreview";
import RefundVoidDialog from "./RefundVoidDialog";
import {
  X,
  Maximize2,
  Minimize2,
  ChevronLeft,
  User,
  Scissors,
  AlertCircle,
  CheckCircle2,
  Plus,
  Search,
  Keyboard,
  Merge,
} from "lucide-react";

// Mock open tickets for merge functionality demo
const MOCK_OPEN_TICKETS: OpenTicket[] = [
  {
    id: "ticket-1",
    client: {
      id: "client-1",
      firstName: "Sarah",
      lastName: "Johnson",
      phone: "+1 555-123-4567",
      email: "sarah.j@email.com",
    },
    services: [
      { id: "s1", serviceId: "1", serviceName: "Haircut - Women", price: 65, duration: 60, status: "in_progress" as const },
      { id: "s2", serviceId: "3", serviceName: "Color - Full", price: 120, duration: 120, status: "not_started" as const },
    ],
    subtotal: 185,
    tax: 15.73,
    discount: 0,
    total: 200.73,
    createdAt: new Date(Date.now() - 45 * 60000), // 45 mins ago
  },
  {
    id: "ticket-2",
    client: {
      id: "client-2",
      firstName: "Mike",
      lastName: "Chen",
      phone: "+1 555-987-6543",
    },
    services: [
      { id: "s3", serviceId: "2", serviceName: "Haircut - Men", price: 45, duration: 45, status: "completed" as const },
    ],
    subtotal: 45,
    tax: 3.83,
    discount: 0,
    total: 48.83,
    createdAt: new Date(Date.now() - 30 * 60000), // 30 mins ago
  },
  {
    id: "ticket-3",
    client: null,
    services: [
      { id: "s4", serviceId: "6", serviceName: "Manicure", price: 35, duration: 30, status: "in_progress" as const },
      { id: "s5", serviceId: "7", serviceName: "Pedicure", price: 50, duration: 45, status: "not_started" as const },
    ],
    subtotal: 85,
    tax: 7.23,
    discount: 10,
    total: 82.23,
    createdAt: new Date(Date.now() - 15 * 60000), // 15 mins ago
  },
];

interface TicketPanelProps {
  isOpen: boolean;
  onClose: () => void;
  staffMembers: StaffMember[];
}

type PanelMode = "dock" | "full";

const getDefaultMode = (): PanelMode => {
  if (typeof window === "undefined") return "dock";
  const saved = localStorage.getItem("checkout-default-mode");
  return (saved === "full" || saved === "dock") ? saved : "dock";
};

export default function TicketPanel({
  isOpen,
  onClose,
  staffMembers,
}: TicketPanelProps) {
  const { toast } = useToast();
  const undoTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const checkoutCloseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const [mode, setMode] = useState<PanelMode>(getDefaultMode());
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [services, setServices] = useState<TicketService[]>([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [hasDiscount, setHasDiscount] = useState(false);
  const [preSelectedStaff, setPreSelectedStaff] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [showServicesOnMobile, setShowServicesOnMobile] = useState(false);
  const [showStaffOnMobile, setShowStaffOnMobile] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [fullPageTab, setFullPageTab] = useState<"services" | "staff">("services");
  const [reassigningServiceIds, setReassigningServiceIds] = useState<string[]>([]);
  
  // Track active staff for visual indication and service assignment
  const [activeStaffId, setActiveStaffId] = useState<string | null>(null);
  
  // Track staff assignments independently from services
  const [assignedStaffIds, setAssignedStaffIds] = useState<Set<string>>(new Set());
  
  // Auto-hide header
  const [headerVisible, setHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const scrollContainerRef = useState<HTMLDivElement | null>(null)[0];
  
  // Confirmation dialogs
  const [showRemoveClientConfirm, setShowRemoveClientConfirm] = useState(false);
  const [showDiscardTicketConfirm, setShowDiscardTicketConfirm] = useState(false);
  const [showPreventStaffRemoval, setShowPreventStaffRemoval] = useState(false);
  const [preventStaffRemovalMessage, setPreventStaffRemovalMessage] = useState("");
  
  // Keyboard shortcuts overlay
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  
  // Split ticket
  const [showSplitTicketDialog, setShowSplitTicketDialog] = useState(false);
  
  // Merge tickets
  const [showMergeTicketsDialog, setShowMergeTicketsDialog] = useState(false);
  
  // Reward points redemption
  const [appliedPointsDiscount, setAppliedPointsDiscount] = useState(0);
  const [redeemedPoints, setRedeemedPoints] = useState(0);
  
  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    discountType: "percentage" | "fixed";
    description: string;
  } | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  
  // Gift card state
  const [appliedGiftCards, setAppliedGiftCards] = useState<{
    code: string;
    balance: number;
    amountUsed: number;
  }[]>([]);
  
  // Service packages
  const [showServicePackages, setShowServicePackages] = useState(false);
  
  // Product sales
  const [showProductSales, setShowProductSales] = useState(false);
  
  // Purchase history
  const [showPurchaseHistory, setShowPurchaseHistory] = useState(false);
  
  // Receipt preview
  const [showReceiptPreview, setShowReceiptPreview] = useState(false);
  
  // Refund/Void
  const [showRefundVoid, setShowRefundVoid] = useState(false);

  const handleCreateClient = (newClient: Partial<Client>) => {
    const client: Client = {
      id: Math.random().toString(),
      firstName: newClient.firstName || "",
      lastName: newClient.lastName || "",
      phone: newClient.phone || "",
      email: newClient.email,
    };
    setSelectedClient(client);
    toast({
      title: "Client Added",
      description: `${client.firstName} ${client.lastName} added to ticket`,
    });
  };

  const handleAddServices = (selectedServices: Service[], staffId?: string, staffName?: string) => {
    const targetStaffId = staffId || preSelectedStaff?.id || activeStaffId || undefined;
    const targetStaffName = staffName || preSelectedStaff?.name || (targetStaffId && staffMembers.find(s => s.id === targetStaffId)?.name) || undefined;
    
    const newTicketServices: TicketService[] = selectedServices.map(service => ({
      id: Math.random().toString(),
      serviceId: service.id,
      serviceName: service.name,
      price: service.price,
      duration: service.duration,
      status: "not_started" as const,
      staffId: targetStaffId,
      staffName: targetStaffName,
    }));
    setServices([...services, ...newTicketServices]);
    
    // If we assigned to a staff, make sure they're in the assigned list
    if (targetStaffId) {
      setAssignedStaffIds(prev => new Set(prev).add(targetStaffId));
    }
    
    setPreSelectedStaff(null);
    setShowServicesOnMobile(false);
    
    toast({
      title: `${selectedServices.length} Service${selectedServices.length > 1 ? 's' : ''} Added`,
      description: targetStaffName ? `Assigned to ${targetStaffName}` : "Service added to ticket",
    });
    console.log(`Added ${selectedServices.length} service(s)`, { staffId: targetStaffId, staffName: targetStaffName });
  };

  const handleAddStaff = (staffId: string, staffName: string) => {
    // Add staff to the assigned set
    setAssignedStaffIds(prev => new Set(prev).add(staffId));
    // Set as active staff
    setActiveStaffId(staffId);
    toast({
      title: "Staff Added",
      description: `${staffName} added to ticket`,
    });
    console.log("Staff added to ticket:", { staffId, staffName });
  };

  const handleAddServiceToStaff = (staffId: string, staffName: string) => {
    // If reassigning existing service(s)
    if (reassigningServiceIds.length > 0) {
      // Only reassign if we have valid staff ID (prevent accidental unassignment)
      if (staffId && staffName) {
        // Update all services being reassigned
        reassigningServiceIds.forEach(serviceId => {
          handleUpdateService(serviceId, {
            staffId,
            staffName,
          });
        });
        // Add this staff to assigned staff list
        setAssignedStaffIds(prev => new Set(prev).add(staffId));
        // Set as active staff so they get the gradient banner and future services
        setActiveStaffId(staffId);
      }
      setReassigningServiceIds([]);
      setFullPageTab("services");
    } else {
      // Adding new service to staff
      // If staffId/staffName are empty, user clicked from unassigned group
      if (staffId && staffName) {
        setPreSelectedStaff({ id: staffId, name: staffName });
        setActiveStaffId(staffId);
        // Ensure staff is in assigned list
        setAssignedStaffIds(prev => new Set(prev).add(staffId));
      } else {
        setPreSelectedStaff(null);
      }
      // For full-page mode, switch to services tab
      setFullPageTab("services");
    }
  };

  const handleReassignStaff = (serviceIdOrIds: string | string[]) => {
    const ids = Array.isArray(serviceIdOrIds) ? serviceIdOrIds : [serviceIdOrIds];
    setReassigningServiceIds(ids);
    setFullPageTab("staff");
  };

  const handleUpdateService = (
    serviceId: string,
    updates: Partial<TicketService>
  ) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, ...updates } : s))
    );
  };

  const handleRemoveService = (serviceId: string) => {
    const serviceToRemove = services.find(s => s.id === serviceId);
    if (!serviceToRemove) return;
    
    const previousServices = [...services];
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
    
    // Clear any existing undo timeout
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
    }
    
    // Show toast with undo action
    toast({
      title: "Service Removed",
      description: `${serviceToRemove.serviceName} removed from ticket`,
      action: (
        <ToastAction altText="Undo" onClick={() => {
          if (undoTimeoutRef.current) {
            clearTimeout(undoTimeoutRef.current);
          }
          setServices(previousServices);
          toast({
            title: "Service Restored",
            description: `${serviceToRemove.serviceName} restored to ticket`,
          });
        }}>
          Undo
        </ToastAction>
      ),
    });
    
    // Set timeout to clear undo option after 5 seconds
    undoTimeoutRef.current = setTimeout(() => {
      undoTimeoutRef.current = null;
    }, 5000);
  };

  const handleRemoveClient = (client: Client | null) => {
    // If removing client and there are services, show confirmation
    if (client === null && selectedClient && services.length > 0) {
      setShowRemoveClientConfirm(true);
    } else {
      setSelectedClient(client);
    }
  };
  
  const confirmRemoveClient = () => {
    setSelectedClient(null);
    setShowRemoveClientConfirm(false);
  };

  const handleRemoveStaff = (staffId: string) => {
    const staffMember = staffMembers.find(s => s.id === staffId);
    const staffName = staffMember?.name || "Staff";
    const servicesCount = services.filter(s => s.staffId === staffId).length;
    
    // Prevent removing last staff member if they have services
    if (assignedStaffIds.size === 1 && servicesCount > 0) {
      setPreventStaffRemovalMessage(`Cannot remove ${staffName}. They are the last staff member with ${servicesCount} service(s). Please reassign their services first.`);
      setShowPreventStaffRemoval(true);
      return;
    }
    
    const previousServices = [...services];
    const previousAssignedStaffIds = new Set(assignedStaffIds);
    const previousActiveStaffId = activeStaffId;
    
    // Remove staff from assigned list
    setAssignedStaffIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(staffId);
      return newSet;
    });
    // Remove all services for this staff
    setServices((prev) => prev.filter((s) => s.staffId !== staffId));
    // Clear active staff if it's the one being removed
    if (activeStaffId === staffId) {
      setActiveStaffId(null);
    }
    
    // Clear any existing undo timeout
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
    }
    
    toast({
      title: "Staff Removed",
      description: `${staffName} and ${servicesCount} service${servicesCount !== 1 ? 's' : ''} removed`,
      action: (
        <ToastAction altText="Undo" onClick={() => {
          if (undoTimeoutRef.current) {
            clearTimeout(undoTimeoutRef.current);
          }
          setServices(previousServices);
          setAssignedStaffIds(previousAssignedStaffIds);
          setActiveStaffId(previousActiveStaffId);
          toast({
            title: "Staff Restored",
            description: `${staffName} and services restored to ticket`,
          });
        }}>
          Undo
        </ToastAction>
      ),
    });
    
    undoTimeoutRef.current = setTimeout(() => {
      undoTimeoutRef.current = null;
    }, 5000);
  };

  const subtotal = services.reduce((sum, s) => sum + s.price, 0);
  const discountedSubtotal = subtotal - discount - appliedPointsDiscount - couponDiscount;
  const tax = Math.max(0, discountedSubtotal) * 0.085;
  const total = Math.max(0, discountedSubtotal) + tax;

  const handleApplyCoupon = (coupon: {
    code: string;
    discount: number;
    discountType: "percentage" | "fixed";
    description: string;
  }) => {
    const discountValue =
      coupon.discountType === "percentage"
        ? (subtotal * coupon.discount) / 100
        : coupon.discount;
    
    setAppliedCoupon(coupon);
    setCouponDiscount(discountValue);
    
    toast({
      title: "Coupon Applied",
      description: `${coupon.code}: ${coupon.description} (-$${discountValue.toFixed(2)})`,
    });
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscount(0);
    toast({
      title: "Coupon Removed",
      description: "Coupon discount has been removed",
    });
  };

  const giftCardTotal = appliedGiftCards.reduce((sum, gc) => sum + gc.amountUsed, 0);

  const handleApplyGiftCard = (giftCard: {
    code: string;
    balance: number;
    amountUsed: number;
  }) => {
    setAppliedGiftCards((prev) => [...prev, giftCard]);
    toast({
      title: "Gift Card Applied",
      description: `${giftCard.code}: $${giftCard.amountUsed.toFixed(2)} applied`,
    });
  };

  const handleRemoveGiftCard = (code: string) => {
    setAppliedGiftCards((prev) => prev.filter((gc) => gc.code !== code));
    toast({
      title: "Gift Card Removed",
      description: `Gift card ${code} has been removed`,
    });
  };

  const handleAddPackage = (
    packageData: {
      id: string;
      name: string;
      description: string;
      services: { serviceId: string; serviceName: string; originalPrice: number; duration?: number }[];
      packagePrice: number;
      validDays: number;
      category: string;
    },
    staffId: string
  ) => {
    const staff = staffMembers.find((s) => s.id === staffId);
    if (!staff) return;

    const packageServices: TicketService[] = packageData.services.map((service, index) => ({
      id: `pkg-${packageData.id}-${service.serviceId}-${Date.now()}-${index}`,
      serviceId: service.serviceId,
      serviceName: service.serviceName,
      price: service.originalPrice,
      duration: service.duration || 30,
      staffId: staffId,
      staffName: staff.name,
      status: "not_started" as const,
    }));

    const totalOriginalPrice = packageData.services.reduce((sum, s) => sum + s.originalPrice, 0);
    const packageDiscount = totalOriginalPrice - packageData.packagePrice;

    setServices((prev) => [...prev, ...packageServices]);
    
    if (!assignedStaffIds.has(staffId)) {
      setAssignedStaffIds((prev) => new Set([...Array.from(prev), staffId]));
    }
    
    setActiveStaffId(staffId);

    const newDiscountAmount = discount + packageDiscount;
    setDiscount(newDiscountAmount);
    if (!hasDiscount && packageDiscount > 0) {
      setHasDiscount(true);
    }

    toast({
      title: "Package Added",
      description: `${packageData.name} added to ${staff.name} (saved $${packageDiscount.toFixed(2)})`,
    });
  };

  const handleAddProducts = (
    items: { productId: string; name: string; price: number; quantity: number }[]
  ) => {
    const productServices: TicketService[] = items.flatMap((item) => {
      const products: TicketService[] = [];
      for (let i = 0; i < item.quantity; i++) {
        products.push({
          id: `product-${item.productId}-${Date.now()}-${i}`,
          serviceId: `product-${item.productId}`,
          serviceName: `[Product] ${item.name}`,
          price: item.price,
          duration: 0,
          staffId: undefined,
          status: "completed" as const,
        });
      }
      return products;
    });

    setServices((prev) => [...prev, ...productServices]);

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    toast({
      title: "Products Added",
      description: `${totalItems} product${totalItems !== 1 ? "s" : ""} added ($${totalValue.toFixed(2)})`,
    });
  };

  const handleRepeatPurchase = (
    items: { id: string; name: string; price: number; staffName: string; type: string }[]
  ) => {
    const repeatedServices: TicketService[] = items.map((item, index) => ({
      id: `repeat-${item.id}-${Date.now()}-${index}`,
      serviceId: item.id,
      serviceName: item.type === "product" ? `[Product] ${item.name}` : item.name,
      price: item.price,
      duration: item.type === "product" ? 0 : 30,
      staffId: undefined,
      status: item.type === "product" ? ("completed" as const) : ("not_started" as const),
    }));

    setServices((prev) => [...prev, ...repeatedServices]);

    toast({
      title: "Purchase Repeated",
      description: `${items.length} item${items.length !== 1 ? "s" : ""} added from previous purchase`,
    });
  };

  const handleRefund = (data: {
    type: "full" | "partial";
    amount: number;
    reason: string;
    refundMethod: string;
    serviceIds: string[];
  }) => {
    toast({
      title: "Refund Processed",
      description: `$${data.amount.toFixed(2)} refunded via ${data.refundMethod}`,
    });
    setShowRefundVoid(false);
  };

  const handleVoid = (reason: string) => {
    setServices([]);
    setSelectedClient(null);
    setDiscount(0);
    setHasDiscount(false);
    setAppliedPointsDiscount(0);
    setRedeemedPoints(0);
    setAppliedCoupon(null);
    setCouponDiscount(0);
    setAppliedGiftCards([]);
    
    toast({
      title: "Transaction Voided",
      description: `Transaction has been voided: ${reason}`,
    });
    setShowRefundVoid(false);
  };

  const handleApplyPointsRedemption = (pointsToRedeem: number, discountValue: number) => {
    setRedeemedPoints(pointsToRedeem);
    setAppliedPointsDiscount(discountValue);
    toast({
      title: "Reward Points Applied",
      description: `${pointsToRedeem.toLocaleString()} points redeemed for $${discountValue.toFixed(2)} discount`,
    });
  };

  const handleRemovePointsRedemption = () => {
    setRedeemedPoints(0);
    setAppliedPointsDiscount(0);
    toast({
      title: "Points Redemption Removed",
      description: "Reward points discount has been removed",
    });
  };

  const handleApplyDiscount = (data: {
    type: "percentage" | "fixed";
    amount: number;
    reason: string;
  }) => {
    const discountValue =
      data.type === "percentage" ? (subtotal * data.amount) / 100 : data.amount;
    setDiscount(discountValue);
    setHasDiscount(true);
    
    toast({
      title: "Discount Applied",
      description: `${data.type === "percentage" ? `${data.amount}%` : `$${data.amount.toFixed(2)}`} discount applied${data.reason ? ` - ${data.reason}` : ''}`,
    });
  };

  const handleRemoveDiscount = () => {
    setDiscount(0);
    setHasDiscount(false);
  };

  const handleDuplicateServices = (serviceIds: string[]) => {
    const servicesToDuplicate = services.filter((s) => serviceIds.includes(s.id));
    const duplicatedServices: TicketService[] = servicesToDuplicate.map((service) => ({
      ...service,
      id: Math.random().toString(),
    }));
    setServices([...services, ...duplicatedServices]);
  };

  const handleSplitTicket = (serviceIds: string[], keepClient: boolean) => {
    // Extract services for new ticket
    const servicesToSplit = services.filter((s) => serviceIds.includes(s.id));
    const remainingServices = services.filter((s) => !serviceIds.includes(s.id));
    
    // Calculate proportional discount distribution
    const splitSubtotal = servicesToSplit.reduce((sum, s) => sum + s.price, 0);
    const splitDiscountPortion = subtotal > 0 ? (splitSubtotal / subtotal) * discount : 0;
    const remainingDiscountPortion = discount - splitDiscountPortion;
    
    // Update current ticket with remaining services and proportional discount
    setServices(remainingServices);
    setDiscount(remainingDiscountPortion);
    
    // Open new ticket with split services
    // Note: In a real implementation, this would create a separate ticket
    // For now, we'll just reset the current ticket with the split services
    toast({
      title: "Ticket Split",
      description: `Created new ticket with ${servicesToSplit.length} service${servicesToSplit.length !== 1 ? 's' : ''}. Original ticket has ${remainingServices.length} service${remainingServices.length !== 1 ? 's' : ''}.`,
    });
    
    // Reset to new ticket with split services
    setServices(servicesToSplit);
    setDiscount(splitDiscountPortion);
    setSelectedClient(keepClient ? selectedClient : null);
    
    // Update assigned staff based on split services
    const splitStaffIds = new Set(
      servicesToSplit
        .filter(s => s.staffId)
        .map(s => s.staffId as string)
    );
    setAssignedStaffIds(splitStaffIds);
    
    // Set active staff to first staff in split services
    const firstStaffId = servicesToSplit.find(s => s.staffId)?.staffId || null;
    setActiveStaffId(firstStaffId);
    
    console.log("Ticket split:", {
      splitServices: servicesToSplit.length,
      remainingServices: remainingServices.length,
      splitDiscount: splitDiscountPortion,
      remainingDiscount: remainingDiscountPortion,
    });
  };

  const handleMergeTickets = (ticketIds: string[], keepCurrentClient: boolean) => {
    // Get the selected tickets from mock data
    const ticketsToMerge = MOCK_OPEN_TICKETS.filter((t) => ticketIds.includes(t.id));
    
    // Combine all services from merged tickets into current ticket
    const mergedServices: TicketService[] = ticketsToMerge.flatMap((t) =>
      t.services.map((s) => ({
        ...s,
        id: Math.random().toString(), // Generate new IDs to avoid conflicts
      }))
    );
    
    // Calculate combined discount
    const mergedDiscount = ticketsToMerge.reduce((sum, t) => sum + t.discount, 0);
    
    // Add merged services to current ticket
    setServices([...services, ...mergedServices]);
    
    // Add merged discount to current discount
    setDiscount(discount + mergedDiscount);
    if (mergedDiscount > 0) {
      setHasDiscount(true);
    }
    
    // Handle client assignment
    if (!keepCurrentClient) {
      setSelectedClient(null);
    }
    
    // Update assigned staff based on merged services
    const mergedStaffIds = mergedServices
      .filter((s) => s.staffId)
      .map((s) => s.staffId as string);
    if (mergedStaffIds.length > 0) {
      setAssignedStaffIds((prev) => {
        const newSet = new Set(prev);
        mergedStaffIds.forEach((id) => newSet.add(id));
        return newSet;
      });
    }
    
    toast({
      title: "Tickets Merged",
      description: `Combined ${ticketsToMerge.length + 1} tickets with ${services.length + mergedServices.length} total services.`,
    });
    
    console.log("Tickets merged:", {
      mergedTickets: ticketIds.length,
      totalServices: services.length + mergedServices.length,
      combinedDiscount: discount + mergedDiscount,
    });
  };

  const handleCheckout = () => {
    setShowPaymentModal(true);
  };

  const handleCompletePayment = (payment: any) => {
    // Auto-complete all services on payment
    services.forEach((s) => {
      if (s.status !== "completed") {
        handleUpdateService(s.id, { status: "completed" });
      }
    });
    
    console.log("Payment completed:", { selectedClient, services, payment });
    setShowPaymentModal(false);
    
    toast({
      title: "Payment Complete!",
      description: `Successfully processed payment of $${total.toFixed(2)}. Ticket will close shortly.`,
      duration: 3000,
    });
    
    // Close the ticket panel after user has time to read the toast
    const closeTimeout = setTimeout(() => {
      onClose();
    }, 2000);
    
    // Store timeout ref for cleanup (using dedicated ref for checkout close)
    if (checkoutCloseTimeoutRef.current) {
      clearTimeout(checkoutCloseTimeoutRef.current);
    }
    checkoutCloseTimeoutRef.current = closeTimeout;
  };

  const handleReset = () => {
    // Check if there's any data to confirm
    if (selectedClient || services.length > 0) {
      setShowDiscardTicketConfirm(true);
    } else {
      performReset();
    }
  };
  
  const performReset = () => {
    setSelectedClient(null);
    setServices([]);
    setDiscount(0);
    setShowServicesOnMobile(false);
    setPreSelectedStaff(null);
    setHasDiscount(false);
    setActiveStaffId(null);
    setAssignedStaffIds(new Set());
    setShowDiscardTicketConfirm(false);
  };

  const handleBulkUpdate = (updates: Partial<TicketService>) => {
    setServices((prev) =>
      prev.map((service) => ({
        ...service,
        ...updates,
        startTime: updates.status === "in_progress" ? new Date() : service.startTime,
      }))
    );
  };

  const handleAssignAllToStaff = (staffId: string) => {
    const staff = staffMembers.find((s) => s.id === staffId);
    if (!staff) return;

    setServices((prev) =>
      prev.map((service) => ({
        ...service,
        staffId: staff.id,
        staffName: staff.name,
      }))
    );
  };

  const getClientStatus = () => {
    if (selectedClient) {
      return {
        complete: true,
        label: `${selectedClient.firstName} ${selectedClient.lastName}`,
      };
    }
    return { complete: false, label: "Select client" };
  };

  const getServicesStatus = () => {
    if (services.length === 0) {
      return { complete: false, label: "Add services" };
    }
    const unassigned = services.filter((s) => !s.staffId).length;
    if (unassigned > 0) {
      return {
        complete: false,
        label: `${unassigned} service${unassigned > 1 ? "s" : ""} need staff`,
      };
    }
    return { complete: true, label: `${services.length} service${services.length > 1 ? "s" : ""}` };
  };

  const canCheckout = services.length > 0 && total > 0;
  const clientStatus = getClientStatus();
  const servicesStatus = getServicesStatus();

  useEffect(() => {
    localStorage.setItem("checkout-default-mode", mode);
  }, [mode]);

  // Cleanup checkout close timeout when panel closes or unmounts
  useEffect(() => {
    if (!isOpen && checkoutCloseTimeoutRef.current) {
      clearTimeout(checkoutCloseTimeoutRef.current);
      checkoutCloseTimeoutRef.current = null;
    }
    
    // Cleanup on unmount to prevent stale timeouts
    return () => {
      if (checkoutCloseTimeoutRef.current) {
        clearTimeout(checkoutCloseTimeoutRef.current);
        checkoutCloseTimeoutRef.current = null;
      }
    };
  }, [isOpen]);

  // Auto-activate staff logic: First staff or only staff is always active
  useEffect(() => {
    const staffArray = Array.from(assignedStaffIds);
    
    // If there's exactly one staff, make them active
    if (staffArray.length === 1) {
      setActiveStaffId(staffArray[0]);
    }
    // If active staff was removed and there are still staff, activate the first one
    else if (staffArray.length > 1 && !activeStaffId) {
      setActiveStaffId(staffArray[0]);
    }
    // If all staff removed, clear active
    else if (staffArray.length === 0) {
      setActiveStaffId(null);
    }
  }, [assignedStaffIds]);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLDivElement;
      const currentScrollY = target.scrollTop;
      
      // Show header at top or when scrolling up
      if (currentScrollY < 10) {
        setHeaderVisible(true);
      } else if (currentScrollY < lastScrollY) {
        // Scrolling up
        setHeaderVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 50) {
        // Scrolling down, hide after 50px
        setHeaderVisible(false);
      }
      
      setLastScrollY(currentScrollY);
    };

    const scrollContainer = document.querySelector('[data-scroll-container]');
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);
      return () => scrollContainer.removeEventListener('scroll', handleScroll);
    }
  }, [lastScrollY]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const modifier = isMac ? e.metaKey : e.ctrlKey;
      
      // ? - Show keyboard shortcuts
      if (e.key === '?' && !e.shiftKey) {
        e.preventDefault();
        setShowKeyboardShortcuts(true);
        return;
      }
      
      // Esc - Close modals/panels
      if (e.key === 'Escape') {
        if (showKeyboardShortcuts) {
          setShowKeyboardShortcuts(false);
        } else if (showPaymentModal) {
          setShowPaymentModal(false);
        } else {
          // Close the panel itself
          onClose();
        }
        return;
      }
      
      // Don't trigger shortcuts if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      
      // Cmd/Ctrl + K - Quick service search
      if (modifier && e.key === 'k') {
        e.preventDefault();
        setFullPageTab('services');
        // Focus the service search input
        setTimeout(() => {
          const searchInput = document.querySelector('[data-testid="input-search-service-full"]') as HTMLInputElement;
          if (searchInput) {
            searchInput.focus();
          }
        }, 100);
        return;
      }
      
      // Cmd/Ctrl + F - Focus client search
      if (modifier && e.key === 'f') {
        e.preventDefault();
        // Focus the client search input
        setTimeout(() => {
          const searchInput = document.querySelector('[data-testid="input-search-client"]') as HTMLInputElement;
          if (searchInput) {
            searchInput.focus();
          }
        }, 100);
        return;
      }
      
      // Cmd/Ctrl + Enter - Proceed to checkout
      if (modifier && e.key === 'Enter') {
        e.preventDefault();
        if (canCheckout) {
          handleCheckout();
        }
        return;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showKeyboardShortcuts, showPaymentModal, canCheckout, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      <div
        className={`fixed right-0 top-0 bottom-0 bg-background border-l shadow-xl z-50 transition-all duration-200 ease-out flex flex-col ${
          mode === "dock" ? "w-full md:w-[900px]" : "w-full"
        }`}
      >
        <div 
          className={`flex items-center justify-between px-2 py-1.5 border-b bg-card transition-transform duration-200 ${
            headerVisible ? 'translate-y-0' : '-translate-y-full'
          }`}
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-panel"
              className="h-9 w-9 hover:bg-destructive/10 hover:text-destructive shrink-0 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              aria-label="Close checkout panel"
            >
              <X className="h-5 w-5" />
            </Button>
            <div className="flex items-baseline gap-2 flex-1 min-w-0">
              <span className="text-sm font-normal text-muted-foreground">New Ticket</span>
              <span className="text-xs text-muted-foreground/60 truncate">
                #{Math.random().toString(36).substr(2, 9).toUpperCase()}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowKeyboardShortcuts(true)}
                  data-testid="button-shortcuts"
                  className="h-7 w-7 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  aria-label="Show keyboard shortcuts"
                >
                  <Keyboard className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">
                  Keyboard Shortcuts
                  <br />
                  <span className="text-muted-foreground">Press ?</span>
                </p>
              </TooltipContent>
            </Tooltip>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              data-testid="button-clear"
              className="hidden sm:inline-flex h-7 text-xs"
            >
              Clear
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMode(mode === "dock" ? "full" : "dock")}
                  data-testid="button-toggle-mode"
                  className="hidden md:inline-flex h-7 w-7 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  aria-label={mode === "dock" ? "Expand to full screen" : "Switch to docked view"}
                >
                  {mode === "dock" ? (
                    <Maximize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Minimize2 className="h-3.5 w-3.5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">
                  {mode === "dock" ? "Expand to full page" : "Switch to partial view"}
                  <br />
                  <span className="text-muted-foreground">Preference saved automatically</span>
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div 
          className="flex-1 overflow-hidden" 
          data-scroll-container
          role="main"
          aria-label="Checkout panel content"
        >
          {mode === "full" && (
            <div className="h-full px-3 sm:px-4 lg:px-6 pb-24 sm:pb-0">
              <div className={`h-full grid gap-0 lg:gap-0 ${
                fullPageTab === "services"
                  ? "grid-cols-1 lg:grid-cols-[180px_1fr_506px]"
                  : "grid-cols-1 lg:grid-cols-[1fr_506px]"
              }`}>
                {/* Left Section: Tabs + Categories/Services/Staff */}
                <div className={`hidden lg:block ${
                  fullPageTab === "services" ? "lg:col-span-2" : "lg:col-span-1"
                } h-full pr-6`}>
                  <div className="flex flex-col h-full">
                    {/* Tabs - Stretch across categories and services */}
                    <div className="flex gap-1 mb-2 p-1 bg-muted rounded-lg">
                      <Button
                        variant={fullPageTab === "services" ? "default" : "ghost"}
                        size="sm"
                        className="flex-1 h-9"
                        onClick={() => setFullPageTab("services")}
                        data-testid="button-tab-services"
                      >
                        <Scissors className="h-4 w-4 mr-2" />
                        Services
                      </Button>
                      <Button
                        variant={fullPageTab === "staff" ? "default" : "ghost"}
                        size="sm"
                        className="flex-1 h-9"
                        onClick={() => setFullPageTab("staff")}
                        data-testid="button-tab-staff"
                      >
                        <User className="h-4 w-4 mr-2" />
                        Staff
                      </Button>
                    </div>

                    {/* Content Grid */}
                    <div className={`flex-1 min-h-0 grid gap-6 ${
                      fullPageTab === "services" ? "grid-cols-[180px_1fr]" : "grid-cols-1"
                    }`}>
                      {/* Category Column - Only show in Services tab */}
                      {fullPageTab === "services" && (
                        <div className="h-full overflow-hidden">
                          <CategoryList
                            selectedCategory={selectedCategory}
                            onSelectCategory={setSelectedCategory}
                          />
                        </div>
                      )}

                      {/* Services/Staff Content */}
                      <div className="h-full overflow-hidden">
                        {fullPageTab === "services" ? (
                          <FullPageServiceSelector
                            selectedCategory={selectedCategory}
                            onSelectCategory={setSelectedCategory}
                            onAddServices={handleAddServices}
                            staffMembers={staffMembers}
                            activeStaffId={activeStaffId}
                          />
                        ) : (
                          <StaffGridView
                            staffMembers={staffMembers}
                            services={services}
                            onAddServiceToStaff={handleAddServiceToStaff}
                            reassigningServiceIds={reassigningServiceIds}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary Column - Always at the top */}
                <div className="h-full border-l pl-6 overflow-hidden">
                  <InteractiveSummary
                    selectedClient={selectedClient}
                    services={services}
                    staffMembers={staffMembers}
                    subtotal={subtotal}
                    tax={tax}
                    total={total}
                    onCheckout={handleCheckout}
                    onSelectClient={handleRemoveClient}
                    onCreateClient={handleCreateClient}
                    onUpdateService={handleUpdateService}
                    onRemoveService={handleRemoveService}
                    onRemoveStaff={handleRemoveStaff}
                    onReassignStaff={handleReassignStaff}
                    onAddServiceToStaff={handleAddServiceToStaff}
                    onAddStaff={handleAddStaff}
                    onDuplicateServices={handleDuplicateServices}
                    onRequestAddStaff={() => setFullPageTab("staff")}
                    activeStaffId={activeStaffId}
                    onSetActiveStaff={setActiveStaffId}
                    assignedStaffIds={assignedStaffIds}
                    currentTab={fullPageTab}
                  />
                </div>
              </div>
            </div>
          )}

          <div
            className={`${
              mode === "dock"
                ? "grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-3 lg:gap-6 p-3 sm:p-4 lg:p-6 pb-24 sm:pb-3 lg:pb-6"
                : ""
            }`}
          >

            {mode === "dock" && (
              <div className="space-y-4 lg:space-y-6 hidden lg:block lg:order-1">
                <section>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                      <Scissors className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">
                        {preSelectedStaff
                          ? `Add to ${preSelectedStaff.name}`
                          : activeStaffId && staffMembers.find(s => s.id === activeStaffId)
                            ? `Adding to ${staffMembers.find(s => s.id === activeStaffId)?.name}`
                            : "All Services"}
                      </h3>
                      {preSelectedStaff ? (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Auto-assign to {preSelectedStaff.name}
                        </p>
                      ) : activeStaffId && staffMembers.find(s => s.id === activeStaffId) ? (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Services will be added to {staffMembers.find(s => s.id === activeStaffId)?.name}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <ServiceGrid onAddServices={handleAddServices} staffMembers={staffMembers} />
                </section>
              </div>
            )}

            <div className={`${mode === "dock" ? "lg:space-y-6 lg:order-2" : ""}`}>
              {mode === "dock" && (
                <>
                  {/* Client Section */}
                  <section>
                    <ClientSelector
                      selectedClient={selectedClient}
                      onSelectClient={handleRemoveClient}
                      onCreateClient={handleCreateClient}
                    />
                  </section>

                  {/* Services Section */}
                  <section className="mt-3 sm:mt-4">
                    {services.length > 0 && (
                      <div className="flex items-center justify-between mb-3 px-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm">Services</h3>
                          <Badge variant="secondary" className="text-xs h-5">
                            {services.length}
                          </Badge>
                        </div>
                        <QuickActions
                          services={services}
                          staffMembers={staffMembers}
                          onBulkUpdate={handleBulkUpdate}
                          onAssignAllToStaff={handleAssignAllToStaff}
                          onSplitTicket={() => setShowSplitTicketDialog(true)}
                          onMergeTickets={() => setShowMergeTicketsDialog(true)}
                          onOpenPackages={() => setShowServicePackages(true)}
                          onOpenProducts={() => setShowProductSales(true)}
                          onOpenReceipt={() => setShowReceiptPreview(true)}
                          onOpenRefundVoid={() => setShowRefundVoid(true)}
                        />
                      </div>
                    )}

                    {services.length > 0 ? (
                      <div className="space-y-2">
                        <ServiceListGrouped
                          services={services}
                          staffMembers={staffMembers}
                          onUpdateService={handleUpdateService}
                          onRemoveService={handleRemoveService}
                          onRemoveStaff={handleRemoveStaff}
                          onAddServiceToStaff={handleAddServiceToStaff}
                          onAddStaff={handleAddStaff}
                          onDuplicateServices={handleDuplicateServices}
                          onReassignStaff={handleReassignStaff}
                          activeStaffId={activeStaffId}
                          onSetActiveStaff={setActiveStaffId}
                          assignedStaffIds={assignedStaffIds}
                        />
                      </div>
                    ) : null}

                    {/* Add Service/Staff Buttons */}
                    <div className="flex items-center gap-2 mt-3">
                      <Button
                        variant="outline"
                        className="flex-1 h-11 justify-center gap-2"
                        onClick={() => setShowServicesOnMobile(true)}
                        data-testid="button-add-service"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Service</span>
                      </Button>
                      <span className="text-sm text-muted-foreground">or</span>
                      <Button
                        variant="outline"
                        className="flex-1 h-11 justify-center gap-2"
                        onClick={() => setShowStaffOnMobile(true)}
                        data-testid="button-add-staff"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Staff</span>
                      </Button>
                    </div>
                  </section>
                </>
              )}
            </div>

          </div>
        </div>

        {mode === "dock" && (
          <div className="border-t bg-card">
            <div className="p-4 space-y-3">
              {/* Reward Points Section - only show if client has points */}
              {selectedClient && (selectedClient.rewardPoints || 0) >= 100 && services.length > 0 && (
                <RewardPointsRedemption
                  client={selectedClient}
                  subtotal={subtotal}
                  currentDiscount={discount}
                  onApplyPoints={handleApplyPointsRedemption}
                  onRemovePointsRedemption={handleRemovePointsRedemption}
                  appliedPointsDiscount={appliedPointsDiscount}
                />
              )}
              
              {/* Coupon Entry Section */}
              {services.length > 0 && (
                <CouponEntry
                  subtotal={subtotal}
                  onApplyCoupon={handleApplyCoupon}
                  onRemoveCoupon={handleRemoveCoupon}
                  appliedCoupon={appliedCoupon}
                  disabled={services.length === 0}
                />
              )}
              
              {/* Gift Card Section */}
              {services.length > 0 && (
                <GiftCardEntry
                  remainingTotal={total}
                  onApplyGiftCard={handleApplyGiftCard}
                  onRemoveGiftCard={handleRemoveGiftCard}
                  appliedGiftCards={appliedGiftCards}
                  disabled={services.length === 0}
                />
              )}
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total</span>
                <div className="text-right">
                  {giftCardTotal > 0 && (
                    <div className="text-xs text-muted-foreground line-through">
                      ${total.toFixed(2)}
                    </div>
                  )}
                  <span className="font-bold text-2xl" data-testid="text-footer-total">
                    ${Math.max(0, total - giftCardTotal).toFixed(2)}
                  </span>
                </div>
              </div>
              <Button
                className="w-full h-12 text-base font-medium"
                disabled={!canCheckout}
                onClick={handleCheckout}
                data-testid="button-checkout-footer"
              >
                {canCheckout
                  ? giftCardTotal > 0
                    ? `Complete - $${Math.max(0, total - giftCardTotal).toFixed(2)} remaining`
                    : `Complete - $${total.toFixed(2)}`
                  : "Add services to continue"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <PaymentModal
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        total={total}
        onComplete={handleCompletePayment}
        staffMembers={staffMembers.map((s) => ({ id: s.id, name: s.name }))}
      />

      <Dialog open={showServicesOnMobile} onOpenChange={(open) => {
        setShowServicesOnMobile(open);
        if (!open) setPreSelectedStaff(null);
      }}>
        <DialogContent className="max-w-full h-full w-full p-0 gap-0 flex flex-col lg:hidden">
          <DialogHeader className="flex-shrink-0 px-4 py-3 border-b">
            <DialogTitle className="text-lg">
              {preSelectedStaff
                ? `Add to ${preSelectedStaff.name}`
                : activeStaffId && staffMembers.find(s => s.id === activeStaffId)
                  ? `Adding to ${staffMembers.find(s => s.id === activeStaffId)?.name}`
                  : "All Services"}
            </DialogTitle>
            {preSelectedStaff ? (
              <p className="text-sm text-muted-foreground mt-1">
                Services will be auto-assigned to {preSelectedStaff.name}
              </p>
            ) : activeStaffId && staffMembers.find(s => s.id === activeStaffId) ? (
              <p className="text-sm text-muted-foreground mt-1">
                Services will be added to {staffMembers.find(s => s.id === activeStaffId)?.name}
              </p>
            ) : null}
          </DialogHeader>
          <div className="flex-1 overflow-hidden p-4 min-h-0">
            <ServiceGrid onAddServices={handleAddServices} staffMembers={staffMembers} />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showStaffOnMobile} onOpenChange={setShowStaffOnMobile}>
        <DialogContent className="max-w-full h-full w-full p-0 gap-0 flex flex-col lg:hidden">
          <DialogHeader className="flex-shrink-0 px-4 py-3 border-b">
            <DialogTitle className="text-lg">Select Staff Member</DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Add a staff member to the ticket
            </p>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto p-4">
            {staffMembers.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-sm text-muted-foreground">No staff members available</p>
              </Card>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {staffMembers.map((staff) => {
                  const isAssigned = assignedStaffIds.has(staff.id);
                  const serviceCount = services.filter(s => s.staffId === staff.id).length;
                  
                  return (
                    <Card
                      key={staff.id}
                      className={`p-4 hover-elevate active-elevate-2 cursor-pointer transition-all ${
                        isAssigned ? 'border-primary' : ''
                      }`}
                      onClick={() => {
                        handleAddStaff(staff.id, staff.name);
                        setShowStaffOnMobile(false);
                        // Immediately open service selector with this staff pre-selected
                        setPreSelectedStaff({ id: staff.id, name: staff.name });
                        setTimeout(() => setShowServicesOnMobile(true), 150);
                      }}
                      data-testid={`card-staff-select-${staff.id}`}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-lg font-semibold text-primary">
                            {staff.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                          </span>
                        </div>
                        <div className="text-center">
                          <h4 className="font-semibold text-sm">{staff.name}</h4>
                          {isAssigned && (
                            <Badge variant="secondary" className="mt-1.5 text-xs">
                              {serviceCount} service{serviceCount !== 1 ? 's' : ''}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Discard Ticket Confirmation */}
      <AlertDialog open={showDiscardTicketConfirm} onOpenChange={setShowDiscardTicketConfirm}>
        <AlertDialogContent data-testid="dialog-discard-ticket">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              Discard Ticket?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to discard this ticket? {selectedClient && `Client: ${selectedClient.firstName} ${selectedClient.lastName}.`} {services.length > 0 && `${services.length} service(s) will be lost.`} This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-discard">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={performReset}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-discard"
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Keyboard Shortcuts Overlay */}
      <Dialog open={showKeyboardShortcuts} onOpenChange={setShowKeyboardShortcuts}>
        <DialogContent className="max-w-2xl" data-testid="dialog-keyboard-shortcuts">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard className="h-5 w-5" />
              Keyboard Shortcuts
            </DialogTitle>
            <DialogDescription>
              Use these shortcuts to navigate faster
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {/* General Shortcuts */}
            <div>
              <h3 className="text-sm font-semibold mb-3">General</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Show keyboard shortcuts</span>
                  <Badge variant="outline" className="font-mono">?</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Close modal/panel</span>
                  <Badge variant="outline" className="font-mono">Esc</Badge>
                </div>
              </div>
            </div>

            <Separator />

            {/* Navigation Shortcuts */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Navigation</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Quick service search</span>
                  <Badge variant="outline" className="font-mono">⌘ K / Ctrl K</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Focus client search</span>
                  <Badge variant="outline" className="font-mono">⌘ F / Ctrl F</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Navigate between elements</span>
                  <Badge variant="outline" className="font-mono">Tab</Badge>
                </div>
              </div>
            </div>

            <Separator />

            {/* Actions Shortcuts */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Actions</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Proceed to checkout</span>
                  <Badge variant="outline" className="font-mono">⌘ Enter / Ctrl Enter</Badge>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Remove Client Confirmation */}
      <AlertDialog open={showRemoveClientConfirm} onOpenChange={setShowRemoveClientConfirm}>
        <AlertDialogContent data-testid="dialog-remove-client">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              Remove Client?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This ticket has {services.length} service(s). Are you sure you want to remove the client? The services will remain but will be unassigned from the client.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-remove-client">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemoveClient}
              data-testid="button-confirm-remove-client"
            >
              Remove Client
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Prevent Staff Removal Alert */}
      <AlertDialog open={showPreventStaffRemoval} onOpenChange={setShowPreventStaffRemoval}>
        <AlertDialogContent data-testid="dialog-prevent-staff-removal">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              Cannot Remove Staff
            </AlertDialogTitle>
            <AlertDialogDescription>
              {preventStaffRemovalMessage}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction 
              onClick={() => setShowPreventStaffRemoval(false)}
              data-testid="button-ok-prevent-staff-removal"
            >
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Split Ticket Dialog */}
      <SplitTicketDialog
        open={showSplitTicketDialog}
        onClose={() => setShowSplitTicketDialog(false)}
        services={services}
        client={selectedClient}
        subtotal={subtotal}
        tax={tax}
        discount={discount}
        onSplit={handleSplitTicket}
      />

      {/* Merge Tickets Dialog */}
      <MergeTicketsDialog
        open={showMergeTicketsDialog}
        onClose={() => setShowMergeTicketsDialog(false)}
        currentTicket={{
          client: selectedClient,
          services: services,
          subtotal: subtotal,
          tax: tax,
          discount: discount,
          total: total,
        }}
        openTickets={MOCK_OPEN_TICKETS}
        onMerge={handleMergeTickets}
      />

      {/* Service Packages Dialog */}
      <ServicePackages
        open={showServicePackages}
        onOpenChange={setShowServicePackages}
        staffMembers={staffMembers}
        onSelectPackage={handleAddPackage}
      />

      {/* Product Sales Dialog */}
      <ProductSales
        open={showProductSales}
        onOpenChange={setShowProductSales}
        onAddProducts={handleAddProducts}
      />

      {/* Purchase History Dialog */}
      {selectedClient && (
        <PurchaseHistory
          client={selectedClient}
          open={showPurchaseHistory}
          onOpenChange={setShowPurchaseHistory}
          onRepeatPurchase={handleRepeatPurchase}
        />
      )}

      {/* Receipt Preview Dialog */}
      <ReceiptPreview
        open={showReceiptPreview}
        onOpenChange={setShowReceiptPreview}
        services={services.map((s) => ({
          id: s.id,
          name: s.serviceName,
          price: s.price,
          staffName: s.staffId
            ? staffMembers.find((staff) => staff.id === s.staffId)?.name
            : undefined,
        }))}
        client={selectedClient}
        subtotal={subtotal}
        discount={discount}
        tax={tax}
        total={total}
        pointsRedeemed={redeemedPoints}
        pointsDiscount={appliedPointsDiscount}
        couponCode={appliedCoupon?.code}
        couponDiscount={couponDiscount}
        giftCardPayments={appliedGiftCards.map((gc) => ({
          code: gc.code,
          amount: gc.amountUsed,
        }))}
      />

      {/* Refund/Void Dialog */}
      <RefundVoidDialog
        open={showRefundVoid}
        onOpenChange={setShowRefundVoid}
        services={services.map((s) => ({
          id: s.id,
          name: s.serviceName,
          price: s.price,
        }))}
        total={total}
        onRefund={handleRefund}
        onVoid={handleVoid}
      />
    </>
  );
}
