import type { Barber } from "@/types/content";
import BarberAvatar from "./BarberAvatar";

const BarberCard = ({ barber }: { barber: Barber }) => {
  return (
    <div className="min-w-0">
      <div className="flex min-w-0 items-start gap-4">
        <BarberAvatar name={barber.name ?? "-"} src={barber.photoUrl} />

        <div className="min-w-0 flex-1">
          <span className="display-md block min-w-0 break-words leading-tight">
            {barber.name}
          </span>

          {barber.bio && (
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {barber.bio}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-muted/15 pt-3">
        <span className="label-mono text-xs uppercase tracking-wider text-muted">
          {barber.isOwner ? "Shop Owner" : "Master Barber"}
        </span>

        {barber.isOwner && (
          <span className="h-1.5 w-1.5 rounded-full bg-burgundy" />
        )}
      </div>
    </div>
  );
};

export default BarberCard;
