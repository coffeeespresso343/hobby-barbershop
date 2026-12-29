import type { Barber } from "@/types/content";
import BarberAvatar from "./BarberAvatar";

const BarberCard = ({ barber }: { barber: Barber }) => {
  return (
    <div className="flex min-w-0 items-start gap-4">
      <BarberAvatar name={barber.name ?? "-"} src={barber.photoUrl} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="display-md min-w-0 break-words">{barber.name}</span>

          {barber.isOwner && (
            <span className="inline-flex shrink-0 items-center rounded-full bg-burgundy/50 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-espresso">
              Owner
            </span>
          )}
        </div>

        {barber.bio && (
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {barber.bio}
          </p>
        )}
      </div>
    </div>
  );
};

export default BarberCard;
