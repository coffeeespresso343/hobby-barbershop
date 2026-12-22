import { User } from "lucide-react";

interface Props {
  name: string;
  isOwner: boolean;
  bio?: string;
}

const BarberCard = ({ name, isOwner, bio }: Props) => {
  return (
    <div className="flex min-w-0 items-start gap-4">
      <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-burgundy">
        <User className="size-8 text-cream" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="display-md min-w-0 break-words">{name}</span>

          {isOwner && (
            <span className="inline-flex shrink-0 items-center rounded-full bg-burgundy/50 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-espresso">
              Owner
            </span>
          )}
        </div>

        {bio && (
          <p className="mt-1 text-sm leading-relaxed text-muted">{bio}</p>
        )}
      </div>
    </div>
  );
};

export default BarberCard;
