import ProfileForm from "@/features/auth/ProfileForm";
import { Mail, Pencil, Phone, User } from "lucide-react";
import { useState } from "react";
import Reveal from "./Reveal";

interface Props {
  fullName?: string;
  email?: string;
  phone?: string;
}

const ProfileCard = ({ fullName, email, phone }: Props) => {
  const [openEdit, setOpenEdit] = useState(false);
  return (
    <>
      <div className="relative mb-4 min-w-0 max-w-md rounded-xl bg-burgundy/5 flex items-start p-4 gap-4">
        {!openEdit ? (
          <button
            type="button"
            onClick={() => setOpenEdit(true)}
            className="absolute right-2 top-2 text-muted hover:text-espresso"
          >
            <Pencil className="size-4" />
          </button>
        ) : null}
        <div className="inline-flex bg-beige p-2 rounded-full text-muted">
          <User size={32} />
        </div>

        <div>
          <div className="display-md mb-3">{fullName ?? "Customer"}</div>
          <div className="flex items-center gap-2">
            <Mail size={14} className="text-muted" />
            <span>{email ?? "-"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-muted" />
            <span>{phone ?? "-"}</span>
          </div>
        </div>
      </div>

      {openEdit ? (
        <Reveal>
          <ProfileForm onCancel={() => setOpenEdit(false)} />
        </Reveal>
      ) : null}
    </>
  );
};

export default ProfileCard;
