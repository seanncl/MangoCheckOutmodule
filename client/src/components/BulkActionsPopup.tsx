import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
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
  ChevronUp,
} from "lucide-react";
import { ServiceStatus } from "./ServiceList";

interface BulkActionsPopupProps {
  selectedCount: number;
  onReset: () => void;
  onAction: (action: string, statusValue?: ServiceStatus) => void;
}

export function BulkActionsPopup({
  selectedCount,
  onReset,
  onAction,
}: BulkActionsPopupProps) {
  const [open, setOpen] = useState(false);

  const handleAction = (action: string, status?: ServiceStatus) => {
    onAction(action, status);
    setOpen(false);
  };

  const handleReset = () => {
    onReset();
    setOpen(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Popover open={open} onOpenChange={setOpen} modal={false}>
        <PopoverTrigger asChild>
          <Button
            size="lg"
            className="rounded-full shadow-lg h-14 px-6 gap-2"
            data-testid="bulk-actions-fab"
          >
            <Badge variant="secondary" className="rounded-full h-6 px-2">
              {selectedCount}
            </Badge>
            <span className="font-medium">
              {selectedCount === 1 ? "Service" : "Services"} Selected
            </span>
            <ChevronUp className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          className="w-80 p-0 mb-2" 
          align="end"
          side="top"
          data-testid="bulk-actions-popup"
        >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
          <h3 className="text-sm font-semibold">
            Bulk Actions
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            data-testid="button-reset-selection"
          >
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        </div>

        {/* Actions List */}
        <div className="p-2 space-y-1">
          {/* Main Actions */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => handleAction("reassign")}
            data-testid="bulk-action-reassign"
          >
            <UserCircle2 className="mr-3 h-4 w-4" />
            Reassign Staff
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => handleAction("change_item")}
            data-testid="bulk-action-change-item"
          >
            <RefreshCw className="mr-3 h-4 w-4" />
            Change Item
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => handleAction("change_price")}
            data-testid="bulk-action-change-price"
          >
            <DollarSign className="mr-3 h-4 w-4" />
            Change Price
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => handleAction("discount")}
            data-testid="bulk-action-discount"
          >
            <Percent className="mr-3 h-4 w-4" />
            Discount Items
          </Button>

          <Separator className="my-1" />

          {/* Status Actions */}
          <div className="px-2 py-1.5">
            <p className="text-xs font-medium text-muted-foreground mb-1.5">
              Change Status
            </p>
            <div className="space-y-0.5">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-8"
                onClick={() => handleAction("change_status", "not_started")}
                data-testid="bulk-action-status-not-started"
              >
                <Circle className="mr-3 h-3.5 w-3.5" />
                Not Started
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-8"
                onClick={() => handleAction("change_status", "in_progress")}
                data-testid="bulk-action-status-in-service"
              >
                <Play className="mr-3 h-3.5 w-3.5" />
                In Service
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-8"
                onClick={() => handleAction("change_status", "paused")}
                data-testid="bulk-action-status-pause"
              >
                <Pause className="mr-3 h-3.5 w-3.5" />
                Pause
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-8"
                onClick={() => handleAction("change_status", "completed")}
                data-testid="bulk-action-status-done"
              >
                <CheckCircle2 className="mr-3 h-3.5 w-3.5" />
                Done
              </Button>
            </div>
          </div>

          <Separator className="my-1" />

          {/* Other Actions */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => handleAction("duplicate")}
            data-testid="bulk-action-duplicate"
          >
            <Plus className="mr-3 h-4 w-4" />
            Duplicate Services
          </Button>

          <Separator className="my-1" />

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9 text-destructive hover:text-destructive"
            onClick={() => handleAction("remove")}
            data-testid="bulk-action-remove"
          >
            <Trash2 className="mr-3 h-4 w-4" />
            Remove Services
          </Button>
        </div>
      </PopoverContent>
    </Popover>
    </div>
  );
}
