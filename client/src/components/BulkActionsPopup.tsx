import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  UserCircle2,
  RefreshCw,
  DollarSign,
  Percent,
  Circle,
  Play,
  Pause,
  CheckCircle2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ServiceStatus } from "./ServiceList";

interface BulkActionsPopupProps {
  open: boolean;
  selectedCount: number;
  onClose: () => void;
  onReset: () => void;
  onAction: (action: string, statusValue?: ServiceStatus) => void;
}

export function BulkActionsPopup({
  open,
  selectedCount,
  onClose,
  onReset,
  onAction,
}: BulkActionsPopupProps) {
  const handleAction = (action: string, status?: ServiceStatus) => {
    onAction(action, status);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="bulk-actions-popup">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-base font-semibold">
              {selectedCount} {selectedCount === 1 ? "Service" : "Services"} Selected
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              data-testid="button-reset-selection"
            >
              Reset
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-1">
          {/* Main Actions */}
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => handleAction("reassign")}
            data-testid="bulk-action-reassign"
          >
            <UserCircle2 className="mr-3 h-4 w-4" />
            Reassign Staff
          </Button>

          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => handleAction("change_item")}
            data-testid="bulk-action-change-item"
          >
            <RefreshCw className="mr-3 h-4 w-4" />
            Change Item
          </Button>

          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => handleAction("change_price")}
            data-testid="bulk-action-change-price"
          >
            <DollarSign className="mr-3 h-4 w-4" />
            Change Price
          </Button>

          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => handleAction("discount")}
            data-testid="bulk-action-discount"
          >
            <Percent className="mr-3 h-4 w-4" />
            Discount Items
          </Button>

          <Separator className="my-2" />

          {/* Status Actions */}
          <div className="px-2 py-1">
            <p className="text-xs font-medium text-muted-foreground mb-1.5">
              Change Status
            </p>
            <div className="space-y-1">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => handleAction("change_status", "not_started")}
                data-testid="bulk-action-status-not-started"
              >
                <Circle className="mr-3 h-3.5 w-3.5" />
                Not Started
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => handleAction("change_status", "in_progress")}
                data-testid="bulk-action-status-in-service"
              >
                <Play className="mr-3 h-3.5 w-3.5" />
                In Service
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => handleAction("change_status", "paused")}
                data-testid="bulk-action-status-pause"
              >
                <Pause className="mr-3 h-3.5 w-3.5" />
                Pause
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => handleAction("change_status", "completed")}
                data-testid="bulk-action-status-done"
              >
                <CheckCircle2 className="mr-3 h-3.5 w-3.5" />
                Done
              </Button>
            </div>
          </div>

          <Separator className="my-2" />

          {/* Other Actions */}
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => handleAction("duplicate")}
            data-testid="bulk-action-duplicate"
          >
            <Plus className="mr-3 h-4 w-4" />
            Duplicate Services
          </Button>

          <Separator className="my-2" />

          <Button
            variant="ghost"
            className="w-full justify-start text-destructive hover:text-destructive"
            onClick={() => handleAction("remove")}
            data-testid="bulk-action-remove"
          >
            <Trash2 className="mr-3 h-4 w-4" />
            Remove Services
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
