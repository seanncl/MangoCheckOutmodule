import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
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
  ChevronDown,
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
      className="bg-primary/10 border-b px-3 py-2 flex items-center gap-2 overflow-x-auto"
      data-testid="bulk-actions-bar"
    >
      {/* Selection Count */}
      <div className="flex items-center gap-2 pr-2 border-r shrink-0">
        <span className="text-sm font-semibold">
          {selectedCount} Selected
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onReset}
          data-testid="button-reset-selection"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-1 flex-1 overflow-x-auto">
        <Button
          variant="secondary"
          size="sm"
          className="h-8 shrink-0"
          onClick={() => onAction("reassign")}
          data-testid="bulk-action-reassign"
        >
          <UserCircle2 className="mr-1.5 h-4 w-4" />
          Reassign
        </Button>

        <Button
          variant="secondary"
          size="sm"
          className="h-8 shrink-0"
          onClick={() => onAction("change_item")}
          data-testid="bulk-action-change-item"
        >
          <RefreshCw className="mr-1.5 h-4 w-4" />
          Change
        </Button>

        <Button
          variant="secondary"
          size="sm"
          className="h-8 shrink-0"
          onClick={() => onAction("change_price")}
          data-testid="bulk-action-change-price"
        >
          <DollarSign className="mr-1.5 h-4 w-4" />
          Price
        </Button>

        <Button
          variant="secondary"
          size="sm"
          className="h-8 shrink-0"
          onClick={() => onAction("discount")}
          data-testid="bulk-action-discount"
        >
          <Percent className="mr-1.5 h-4 w-4" />
          Discount
        </Button>

        {/* Status Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              size="sm"
              className="h-8 shrink-0"
              data-testid="bulk-action-status-menu"
            >
              Status
              <ChevronDown className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem 
              onClick={() => onAction("change_status", "not_started")}
              data-testid="bulk-action-status-not-started"
            >
              <Circle className="mr-2 h-4 w-4" />
              Not Started
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onAction("change_status", "in_progress")}
              data-testid="bulk-action-status-in-service"
            >
              <Play className="mr-2 h-4 w-4" />
              In Service
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onAction("change_status", "paused")}
              data-testid="bulk-action-status-pause"
            >
              <Pause className="mr-2 h-4 w-4" />
              Pause
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onAction("change_status", "completed")}
              data-testid="bulk-action-status-done"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Done
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="secondary"
          size="sm"
          className="h-8 shrink-0"
          onClick={() => onAction("duplicate")}
          data-testid="bulk-action-duplicate"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Duplicate
        </Button>

        <Button
          variant="destructive"
          size="sm"
          className="h-8 shrink-0"
          onClick={() => onAction("remove")}
          data-testid="bulk-action-remove"
        >
          <Trash2 className="mr-1.5 h-4 w-4" />
          Remove
        </Button>
      </div>
    </div>
  );
}
