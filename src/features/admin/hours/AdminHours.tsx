import { ErrorNotice, LoadingRows } from "@/components/ui/AsyncState";
import { PanelHeader } from "../AdminUi";
import { useAdminHours } from "./queries";
import HourEditor from "./HourEditor";

const AdminHours = () => {
  const { data, isPending, isError, refetch } = useAdminHours();

  return (
    <div className="space-y-8">
      <PanelHeader
        title="Opening hours"
        intro="Customers can only book inside these hours. Changes apply to future bookings; existing ones are not moved."
      />
      {isPending && <LoadingRows rows={4} />}
      {isError && (
        <ErrorNotice what="opening hours" onRetry={() => void refetch()} />
      )}
      {data ? <HourEditor initial={data} /> : null}
    </div>
  );
};

export default AdminHours;
