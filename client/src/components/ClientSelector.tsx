import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Search, User, Plus, AlertTriangle, ChevronDown, UserCircle, Trash2, RefreshCw } from "lucide-react";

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
  inDialog?: boolean;
}

// Mock client data for demonstration
const MOCK_CLIENTS: Client[] = [
  {
    id: "1",
    firstName: "Jane",
    lastName: "Doe",
    phone: "+1 270-994-0616",
    email: "seanncl@gmail.com",
  },
  {
    id: "2",
    firstName: "John",
    lastName: "Doe",
    phone: "+1 555-123-4567",
    email: "john@example.com",
  },
];

export default function ClientSelector({
  selectedClient,
  onSelectClient,
  onCreateClient,
  inDialog = false,
}: ClientSelectorProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showNewClientForm, setShowNewClientForm] = useState(false);
  const [showClientProfile, setShowClientProfile] = useState(false);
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
    }
  };

  const filteredClients = MOCK_CLIENTS.filter((client) => {
    const searchLower = searchValue.toLowerCase();
    const fullName = `${client.firstName} ${client.lastName}`.toLowerCase();
    const phone = client.phone.toLowerCase();
    const email = client.email?.toLowerCase() || "";
    return fullName.includes(searchLower) || phone.includes(searchLower) || email.includes(searchLower);
  });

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

  // When shown in dialog, use full layout
  if (inDialog) {
    if (showNewClientForm) {
      return (
        <div className="space-y-4">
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
      );
    }

    return (
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search existing client"
            className="pl-10 h-11"
            data-testid="input-search-client"
          />
        </div>

        {/* Action Cards */}
        <div className="space-y-2">
          <Card
            className="p-4 hover-elevate active-elevate-2 cursor-pointer"
            onClick={() => setShowNewClientForm(true)}
            data-testid="option-new-client"
          >
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Plus className="h-5 w-5 text-primary" />
              </div>
              <span className="font-medium">Add new client</span>
            </div>
          </Card>

          <Card
            className="p-4 hover-elevate active-elevate-2 cursor-pointer"
            onClick={() => onSelectClient(null)}
            data-testid="option-walk-in"
          >
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <User className="h-5 w-5 text-primary" />
              </div>
              <span className="font-medium">Walk-In</span>
            </div>
          </Card>
        </div>

        {/* Client List */}
        {filteredClients.length > 0 && (
          <>
            <Separator />
            <div className="space-y-1">
              {filteredClients.map((client) => (
                <Card
                  key={client.id}
                  className="p-4 hover-elevate active-elevate-2 cursor-pointer"
                  onClick={() => onSelectClient(client)}
                  data-testid={`client-option-${client.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12 flex-shrink-0">
                      <AvatarImage src="" />
                      <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                        {getInitials(client.firstName, client.lastName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-base">
                        {client.firstName} {client.lastName}
                      </h3>
                      <div className="flex flex-col gap-0.5 mt-0.5">
                        <p className="text-sm text-muted-foreground">{client.phone}</p>
                        {client.email && (
                          <p className="text-sm text-muted-foreground">{client.email}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  // Selected client view - matches the new design
  if (selectedClient) {
    return (
      <>
        <Card className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-semibold mb-1" data-testid="text-client-name">
                {selectedClient.firstName} {selectedClient.lastName}
              </h2>
              <p className="text-base text-muted-foreground mb-4" data-testid="text-client-email">
                {selectedClient.email || selectedClient.phone}
              </p>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="rounded-full" data-testid="button-client-actions">
                    Actions
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={() => onSelectClient(null)} data-testid="action-change-client">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Change Client
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowClientProfile(true)} data-testid="action-view-profile">
                    <UserCircle className="mr-2 h-4 w-4" />
                    View Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSelectClient(null)} className="text-destructive" data-testid="action-remove-client">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            <Avatar className="h-20 w-20 flex-shrink-0">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-medium">
                {getInitials(selectedClient.firstName, selectedClient.lastName)}
              </AvatarFallback>
            </Avatar>
          </div>

          {selectedClient.allergies && selectedClient.allergies.length > 0 && (
            <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md flex items-start gap-2">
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

        {/* Client Profile Dialog */}
        <Dialog open={showClientProfile} onOpenChange={setShowClientProfile}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Client Profile</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="flex flex-col items-center gap-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-primary/10 text-primary text-3xl font-medium">
                    {getInitials(selectedClient.firstName, selectedClient.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <h3 className="text-xl font-semibold">
                    {selectedClient.firstName} {selectedClient.lastName}
                  </h3>
                  {selectedClient.loyaltyStatus && (
                    <Badge
                      variant="secondary"
                      className={`mt-2 ${getLoyaltyColor(selectedClient.loyaltyStatus)}`}
                    >
                      {selectedClient.loyaltyStatus}
                    </Badge>
                  )}
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Phone</label>
                  <p className="text-base mt-1">{selectedClient.phone}</p>
                </div>
                {selectedClient.email && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                    <p className="text-base mt-1">{selectedClient.email}</p>
                  </div>
                )}
                {selectedClient.allergies && selectedClient.allergies.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Allergies</label>
                    <div className="mt-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                      <p className="text-sm text-destructive">
                        {selectedClient.allergies.join(", ")}
                      </p>
                    </div>
                  </div>
                )}
                {selectedClient.notes && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Notes</label>
                    <p className="text-base mt-1">{selectedClient.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <Card className="p-3.5">
      <Button
        variant="outline"
        className="w-full justify-start h-10"
        data-testid="button-select-client"
      >
        <Search className="h-4 w-4 mr-2" />
        Search or add client
      </Button>
    </Card>
  );
}
