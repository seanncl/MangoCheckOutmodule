import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Search, User, Plus, AlertTriangle, CheckCircle2 } from "lucide-react";

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  allergies?: string[];
  notes?: string;
  loyaltyStatus?: "bronze" | "silver" | "gold";
}

interface ClientSelectorProps {
  selectedClient: Client | null;
  onSelectClient: (client: Client | null) => void;
  onCreateClient: (client: Partial<Client>) => void;
}

export default function ClientSelector({
  selectedClient,
  onSelectClient,
  onCreateClient,
}: ClientSelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showNewClientForm, setShowNewClientForm] = useState(false);
  const [newClient, setNewClient] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });

  const handleCreateClient = () => {
    if (newClient.firstName && newClient.lastName && newClient.phone) {
      onCreateClient(newClient);
      setShowNewClientForm(false);
      setNewClient({ firstName: "", lastName: "", phone: "" });
      setOpen(false);
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getLoyaltyColor = (status?: string) => {
    switch (status) {
      case "gold":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400";
      case "silver":
        return "bg-gray-400/10 text-gray-700 dark:text-gray-400";
      case "bronze":
        return "bg-amber-600/10 text-amber-700 dark:text-amber-400";
      default:
        return "";
    }
  };

  if (selectedClient) {
    return (
      <div className="space-y-3">
        {/* Compact header showing client is selected */}
        <div className="flex items-center gap-2 px-1">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-muted-foreground">Client</h3>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-green-600 dark:text-green-500 flex-shrink-0" />
              <span className="text-sm font-medium truncate" data-testid="text-client-name-compact">
                {selectedClient.firstName} {selectedClient.lastName}
              </span>
            </div>
          </div>
        </div>

        {/* Detailed client card */}
        <Card className="p-3.5">
          <div className="flex items-center gap-3">
            <Avatar className="h-11 w-11 flex-shrink-0">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-medium">
                {getInitials(selectedClient.firstName, selectedClient.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="font-medium text-base truncate" data-testid="text-client-name">
                  {selectedClient.firstName} {selectedClient.lastName}
                </h3>
                {selectedClient.loyaltyStatus && (
                  <Badge
                    variant="secondary"
                    className={`text-xs ${getLoyaltyColor(selectedClient.loyaltyStatus)}`}
                    data-testid={`badge-loyalty-${selectedClient.loyaltyStatus}`}
                  >
                    {selectedClient.loyaltyStatus}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground" data-testid="text-client-phone">
                {selectedClient.phone}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSelectClient(null)}
              className="flex-shrink-0"
              data-testid="button-change-client"
            >
              Change
            </Button>
          </div>
          {selectedClient.allergies && selectedClient.allergies.length > 0 && (
            <div className="mt-3 p-2.5 bg-destructive/10 border border-destructive/20 rounded-md flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-destructive">Allergies</p>
                <p className="text-sm text-destructive/90 mt-0.5">
                  {selectedClient.allergies.join(", ")}
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Compact header when no client selected */}
      <div className="flex items-center gap-2 px-1">
        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
          <User className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-muted-foreground">Client</h3>
        </div>
      </div>

      {/* Selection card */}
      <Card className="p-3.5">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start h-10"
              data-testid="button-select-client"
            >
              <Search className="h-4 w-4 mr-2" />
              Search or add client
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[400px] p-0" align="start">
            {!showNewClientForm ? (
              <Command>
                <CommandInput placeholder="Search by name or phone..." />
                <CommandList>
                  <CommandEmpty>
                    <div className="p-4 text-center">
                      <p className="text-sm text-muted-foreground mb-3">
                        No client found
                      </p>
                      <Button
                        size="sm"
                        onClick={() => setShowNewClientForm(true)}
                        data-testid="button-create-new-client"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Create New Client
                      </Button>
                    </div>
                  </CommandEmpty>
                  <CommandGroup heading="Options">
                    <CommandItem
                      onSelect={() => {
                        onSelectClient(null);
                        setOpen(false);
                      }}
                      data-testid="option-walk-in"
                    >
                      <User className="h-4 w-4 mr-2" />
                      Walk-in (No Client)
                    </CommandItem>
                    <CommandItem
                      onSelect={() => setShowNewClientForm(true)}
                      data-testid="option-new-client"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create New Client
                    </CommandItem>
                  </CommandGroup>
                </CommandList>
              </Command>
            ) : (
              <div className="p-4">
                <h3 className="font-medium mb-4">New Client</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      First Name *
                    </label>
                    <Input
                      value={newClient.firstName}
                      onChange={(e) =>
                        setNewClient({ ...newClient, firstName: e.target.value })
                      }
                      placeholder="Enter first name"
                      data-testid="input-first-name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      Last Name *
                    </label>
                    <Input
                      value={newClient.lastName}
                      onChange={(e) =>
                        setNewClient({ ...newClient, lastName: e.target.value })
                      }
                      placeholder="Enter last name"
                      data-testid="input-last-name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">
                      Phone *
                    </label>
                    <Input
                      value={newClient.phone}
                      onChange={(e) =>
                        setNewClient({ ...newClient, phone: e.target.value })
                      }
                      placeholder="(555) 123-4567"
                      data-testid="input-phone"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={handleCreateClient}
                      className="flex-1"
                      disabled={
                        !newClient.firstName ||
                        !newClient.lastName ||
                        !newClient.phone
                      }
                      data-testid="button-save-client"
                    >
                      Save
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowNewClientForm(false);
                        setNewClient({ firstName: "", lastName: "", phone: "" });
                      }}
                      data-testid="button-cancel-new-client"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </Card>
    </div>
  );
}
