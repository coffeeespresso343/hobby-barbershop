import BarberAvatar from "./BarberAvatar";

interface Props {
  name: string;
  photoUrl: string | null;
  isOwner: boolean;
  bio?: string;
}

const BarberCard = ({ name, photoUrl, isOwner, bio }: Props) => {
  return (
    <div className="flex min-w-0 items-start gap-4">
      <BarberAvatar name={name} src={photoUrl} />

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
