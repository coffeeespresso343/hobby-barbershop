import { PanelHeader } from "../AdminUi";
import UploadForm from "./UploadForm";
import { useAdminGallery } from "./queries";
import GalleryCard from "./GalleryCard";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";

const AdminGallery = () => {
  const { data, isPending, isError, refetch } = useAdminGallery();

  return (
    <div className="space-y-10">
      <PanelHeader
        title="Gallery"
        intro="Photos for the Lookbook. Unpublish a photo to hide it without deleting it."
      />
      <UploadForm />

      {isPending && <LoadingRows rows={2} />}
      {isError && <ErrorNotice what="gallery" onRetry={() => void refetch()} />}
      {data && data.length === 0 && (
        <EmptyNotice>No photos yet. Upload the first one above.</EmptyNotice>
      )}

      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {(data ?? []).map((item) => (
          <GalleryCard key={item.id} item={item} />
        ))}
      </ul>
    </div>
  );
};

export default AdminGallery;
