import { SectionLabel } from "@/components/ui/SectionLabel";
import AdminNav from "@/features/admin/AdminNav";
import AdminAppointments from "@/features/admin/appointments/AdminAppointments";
import AdminBarbers from "@/features/admin/catalog/AdminBarbers";
import AdminServices from "@/features/admin/catalog/AdminServices";
import AdminGallery from "@/features/admin/gallery/AdminGallery";
import AdminHours from "@/features/admin/hours/AdminHours";
import { parseSection } from "@/features/admin/libs";
import AdminSettings from "@/features/admin/settings/AdminSettings";
import { useSearchParams } from "react-router-dom";

export const AdminPage = () => {
  const [params] = useSearchParams();
  const section = parseSection(params.get("section"));

  return (
    <section className="container-page py-12 md:py-18">
      <SectionLabel>Admin Dashboard</SectionLabel>
      <h1 className="display-lg mt-6 max-w-3xl">Run the shop</h1>

      <div className="mt-10">
        <AdminNav current={section} />
      </div>

      <div className="mt-10">
        {section === "appointments" ? <AdminAppointments /> : null}
        {section === "services" ? <AdminServices /> : null}
        {section === "barbers" ? <AdminBarbers /> : null}
        {section === "hours" ? <AdminHours /> : null}
        {section === "gallery" ? <AdminGallery /> : null}
        {section === "settings" ? <AdminSettings /> : null}
      </div>
    </section>
  );
};

export default AdminPage;
