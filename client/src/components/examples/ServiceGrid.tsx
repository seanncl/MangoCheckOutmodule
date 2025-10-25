import ServiceGrid, { Service } from "../ServiceGrid";

export default function ServiceGridExample() {
  const handleAddService = (service: Service) => {
    console.log("Service added:", service);
  };

  return (
    <div className="max-w-4xl">
      <ServiceGrid onAddService={handleAddService} />
    </div>
  );
}
