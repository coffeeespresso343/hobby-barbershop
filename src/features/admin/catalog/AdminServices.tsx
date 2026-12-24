import { useState } from "react";
import { EditorPanel, PanelHeader } from "../AdminUi";
import { Button } from "@/components/ui/Button";
import { PlusCircle } from "lucide-react";
import { useAdminServices } from "./queries";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import ServiceForm from "./ServiceForm";
import ServiceRow from "./ServiceRow";
import { useShopInfo } from "@/features/shop/querys";

const AdminServices = () => {
  const { data, isPending, isError, refetch } = useAdminServices();
  const { currency } = useShopInfo();
  const [editing, setEditing] = useState<string | "new" | null>(null);

  return (
    <div className="space-y-8">
      <PanelHeader
        title="Services"
        intro="What customers can book. Hide a service to take it off the website and the booking page without losing past bookings."
        action={
          editing !== "new" ? (
            <Button onClick={() => setEditing("new")}>
              <PlusCircle size={16} />
              Add service
            </Button>
          ) : undefined
        }
      />
      {editing === "new" && (
        <EditorPanel title="New service">
          <ServiceForm currency={currency} onDone={() => setEditing(null)} />
        </EditorPanel>
      )}
      {isPending && <LoadingRows rows={4} />}
      {isError && (
        <ErrorNotice what="services" onRetry={() => void refetch()} />
      )}
      {data && data.length === 0 && (
        <EmptyNotice>No services yet! Add the first one.</EmptyNotice>
      )}

      <ul className="space-y-4">
        {(data ?? []).map((service) => (
          <li key={service.id}>
            {editing === service.id ? (
              <EditorPanel title={`Edit ${service.name}`}>
                <ServiceForm
                  service={service}
                  currency={currency}
                  onDone={() => setEditing(null)}
                />
              </EditorPanel>
            ) : (
              <ServiceRow
                service={service}
                currency={currency}
                onEdit={() => setEditing(service.id)}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminServices;
