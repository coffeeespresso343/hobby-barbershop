import { ButtonLink } from "@/components/ui/Button";
import ProfileCard from "@/components/ui/ProfileCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import AppointmentsPanel from "@/features/appointment/AppointmentsPanel";
import { useAuth } from "@/features/auth/authContext";

const DashboardPage = () => {
  const { user, profile } = useAuth();
  const firstName = profile?.fullName.trim().split(/\s+/)[0];

  return (
    <section className="container-page py-20 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <SectionLabel>Customer dashboard</SectionLabel>
          <h1 className="display-lg mt-6 max-w-3xl">
            {firstName ? `Hello, ${firstName}.` : "Your account."}
          </h1>
        </div>
        <ButtonLink to="/book">Book a chair</ButtonLink>
      </div>

      <div className="mt-14 grid gap-16 lg:grid-cols-2 lg:gap-20">
        <div className="lg:col-span-7">
          <h2 className="display-md">Your appointments</h2>
          <AppointmentsPanel />
        </div>

        <div className="lg:col-span-5">
          <h2 className="display-md">Your details</h2>
          <div className="mt-8">
            <ProfileCard
              fullName={profile?.fullName}
              email={user?.email}
              phone={profile?.phone}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
