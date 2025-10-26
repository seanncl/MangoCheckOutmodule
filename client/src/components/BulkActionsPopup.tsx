import { Card } from "@/components/ui/card";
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
  selectedCount: number;
  onReset: () => void;
  onAction: (action: string, statusValue?: ServiceStatus) => void;
}

export function BulkActionsPopup({
  selectedCount,
  onReset,
  onAction,
}: BulkActionsPopupProps) {
  return (
    <div 
      className="absolute right-4 top-20 z-40 animate-in slide-in-from-right-5 fade-in duration-200"
      data-testid="bulk-actions-popup"
    >
      <Card className="w-64 shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
          <div>
            <h3 className="text-sm font-semibold">Bulk Actions</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {selectedCount} {selectedCount === 1 ? "service" : "services"} selected
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onReset}
            data-testid="button-reset-selection"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Actions List */}
        <div className="p-3 space-y-1">
          {/* Main Actions */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => onAction("reassign")}
            data-testid="bulk-action-reassign"
          >
            <UserCircle2 className="mr-3 h-4 w-4" />
            Reassign Staff
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => onAction("change_item")}
            data-testid="bulk-action-change-item"
          >
            <RefreshCw className="mr-3 h-4 w-4" />
            Change Item
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => onAction("change_price")}
            data-testid="bulk-action-change-price"
          >
            <DollarSign className="mr-3 h-4 w-4" />
            Change Price
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => onAction("discount")}
            data-testid="bulk-action-discount"
          >
            <Percent className="mr-3 h-4 w-4" />
            Discount Items
          </Button>

          <Separator className="my-2" />

          {/* Status Actions */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground px-2 py-1">
              Change Status
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start h-8"
              onClick={() => onAction("change_status", "not_started")}
              data-testid="bulk-action-status-not-started"
            >
              <Circle className="mr-3 h-3.5 w-3.5" />
              Not Started
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start h-8"
              onClick={() => onAction("change_status", "in_progress")}
              data-testid="bulk-action-status-in-service"
            >
              <Play className="mr-3 h-3.5 w-3.5" />
              In Service
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start h-8"
              onClick={() => onAction("change_status", "paused")}
              data-testid="bulk-action-status-pause"
            >
              <Pause className="mr-3 h-3.5 w-3.5" />
              Pause
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start h-8"
              onClick={() => onAction("change_status", "completed")}
              data-testid="bulk-action-status-done"
            >
              <CheckCircle2 className="mr-3 h-3.5 w-3.5" />
              Done
            </Button>
          </div>

          <Separator className="my-2" />

          {/* Other Actions */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9"
            onClick={() => onAction("duplicate")}
            data-testid="bulk-action-duplicate"
          >
            <Plus className="mr-3 h-4 w-4" />
            Duplicate Services
          </Button>

          <Separator className="my-2" />

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-9 text-destructive hover:text-destructive"
            onClick={() => onAction("remove")}
            data-testid="bulk-action-remove"
          >
            <Trash2 className="mr-3 h-4 w-4" />
            Remove Services
          </Button>
        </div>
      </Card>
    </div>
  );
}
