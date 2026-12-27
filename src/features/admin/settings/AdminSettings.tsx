import { ErrorNotice, LoadingRows } from "@/components/ui/AsyncState";
import { PanelHeader } from "../AdminUi";
import { useAdminSettings } from "./queries";
import { SiteImages } from "./SiteImages";
import { SettingsForm } from "./SettingsForm";

const AdminSettings = () => {
  const { data, isPending, isError, refetch } = useAdminSettings();

  return (
    <div className="space-y-12">
      <PanelHeader
        title="Shop settings"
        intro="Contact details, booking rules, and photos. These feed the footer, the visit page and the booking page."
      />
      {isPending && <LoadingRows rows={4} />}
      {isError && (
        <ErrorNotice what="shop settings" onRetry={() => void refetch()} />
      )}
      {data === null ? (
        <p className="border border-burgundy p-5 text-burgundy">
          The shop settings row is missing. Run the server, then reload.
        </p>
      ) : null}
      {data ? (
        <>
          <section>
            <h3 className="display-md">Photos</h3>
            <div className="mt-6">
              <SiteImages
                heroPath={data.hero_image_path}
                aboutPath={data.about_image_path}
              />
            </div>
          </section>
          <section>
            <h3 className="display-md">Details and booking rules</h3>
            <div className="mt-6">
              <SettingsForm row={data} />
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
};

export default AdminSettings;
