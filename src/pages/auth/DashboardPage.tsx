import { SectionLabel } from "@/components/ui/SectionLabel";
import { useAuth } from "@/features/auth/authContext";
import ProfileForm from "@/features/auth/ProfileForm";

const DashboardPage = () => {
  const { profile } = useAuth();
  const firstName = profile?.fullName.trim().split(/\s+/)[0];

  return (
    <section className="container-page py-20 md:py-28">
      <SectionLabel>Customer dashboard</SectionLabel>
      <h1 className="display-lg mt-6 max-w-3xl">
        {firstName ? `Hello, ${firstName}.` : "Your account."}
      </h1>

      <div className="mt-14 grid gap-16 lg:grid-cols-2">
        <div>
          <h2 className="display-md mt-6 max-w-3xl">Your details</h2>
          <div className="mt-8">
            <ProfileForm />
          </div>
        </div>

        <div>
          <h2 className="display-md mt-6 max-w-3xl">Your appointments</h2>
          <p>[Booking system later.]</p>
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
