import ClientSelector, { Client } from "../ClientSelector";
import { useState } from "react";

export default function ClientSelectorExample() {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const handleCreateClient = (newClient: Partial<Client>) => {
    const client: Client = {
      id: Math.random().toString(),
      firstName: newClient.firstName || "",
      lastName: newClient.lastName || "",
      phone: newClient.phone || "",
      email: newClient.email,
      allergies: ["Latex", "Peanuts"],
      loyaltyStatus: "gold",
    };
    setSelectedClient(client);
    console.log("Client created:", client);
  };

  return (
    <div className="max-w-2xl">
      <ClientSelector
        selectedClient={selectedClient}
        onSelectClient={setSelectedClient}
        onCreateClient={handleCreateClient}
      />
    </div>
  );
}
