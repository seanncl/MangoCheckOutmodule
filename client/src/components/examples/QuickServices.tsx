import QuickServices from "../QuickServices";
import { Service } from "../ServiceGrid";

export default function QuickServicesExample() {
  const handleAddService = (service: Service) => {
    console.log("Service added:", service);
  };

  return (
    <div className="max-w-md">
      <QuickServices onAddService={handleAddService} />
    </div>
  );
}
