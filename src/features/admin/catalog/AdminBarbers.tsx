import { useState } from "react";
import { useAdminBarbers } from "./queries";
import { EditorPanel, PanelHeader } from "../AdminUi";
import { Button } from "@/components/ui/Button";
import { PlusCircle } from "lucide-react";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import BarberRow from "./BarberRow";
import BarberForm from "./BarberForm";

const AdminBarbers = () => {
  const { data, isPending, isError, refetch } = useAdminBarbers();
  const [editing, setEditing] = useState<string | "new" | null>(null);

  return (
    <div className="space-y-8">
      <PanelHeader
        title="Barbers"
        intro="Who customers can book. Hiding a barber stops new bookings. Their existing booking stay confirmed until you cancel them under Appointments."
        action={
          editing !== "new" && (
            <Button onClick={() => setEditing("new")}>
              <PlusCircle size={16} /> Add barber
            </Button>
          )
        }
      />
      {editing === "new" && (
        <EditorPanel title="New barber">
          <BarberForm onDone={() => setEditing(null)} />
        </EditorPanel>
      )}
      {isPending && <LoadingRows rows={3} />}
      {isError && <ErrorNotice what="barbers" onRetry={() => void refetch()} />}
      {data && data.length === 0 && (
        <EmptyNotice>
          No barbers yet. Customers cannout book until you add one.
        </EmptyNotice>
      )}

      <ul className="space-y-3">
        {(data ?? []).map((barber) => (
          <li key={barber.id}>
            {editing === barber.id ? (
              <EditorPanel title={`Edit ${barber.name}`}>
                <BarberForm barber={barber} onDone={() => setEditing(null)} />
              </EditorPanel>
            ) : (
              <BarberRow
                key={barber.id}
                barber={barber}
                onEdit={() => setEditing(barber.id)}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminBarbers;
