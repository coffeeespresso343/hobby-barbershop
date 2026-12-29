import { signOut } from "@/features/auth/authApi";
import { useAuth } from "@/features/auth/authContext";
import { cn } from "@/lib/cn";
import { LogIn, LogOut, ShieldCheck, UserCog } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Button, ButtonLink } from "../ui/Button";
import { useToast } from "../toast/toastContext";

const AccountLinks = ({ layout }: { layout: "desktop" | "mobile" }) => {
  const { status, isAdmin } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const link = cn(
    layout === "desktop"
      ? "label-mono py-2 text-espresso hover:text-burgundy"
      : "flex items-center gap-1.5 text-sm font-semibold text-espresso",
  );

  const onSignOut = () => {
    void signOut().then(
      () => {
        navigate("/", { replace: true });
        toast.success("You are logged out.");
      },
      () => toast.error("We could not log you out. Please try again."),
    );
  };

  const items =
    status === "authenticated" ? (
      <>
        <div
          className={layout === "desktop" ? "space-x-4" : "flex flex-col gap-3"}
        >
          <ButtonLink to="/dashboard" variant="light" className="w-fit">
            {layout === "mobile" && <UserCog size={16} strokeWidth={2} />}
            Account
          </ButtonLink>
          {isAdmin &&
            (layout === "desktop" ? (
              <Link to="/admin" className={link}>
                Admin
              </Link>
            ) : (
              <ButtonLink to="/admin" variant="secondary" className="w-fit">
                <ShieldCheck size={16} strokeWidth={2} />
                Admin
              </ButtonLink>
            ))}

          <Button
            type="button"
            onClick={onSignOut}
            variant="outlineLight"
            className={cn(
              "w-fit text-red-800 border-red-800/20",
              layout === "desktop" ? "border-none" : "",
            )}
          >
            {layout === "mobile" && <LogOut size={16} strokeWidth={2} />}
            Log out
          </Button>
        </div>
      </>
    ) : (
      <div>
        <ButtonLink variant="light" to="/login">
          <LogIn size={18} />
          Login
        </ButtonLink>
      </div>
    );

  return (
    <div
      className={cn(
        layout === "desktop"
          ? "hidden items-center gap-6 lg:flex"
          : "mt-6 flex flex-col border-t border-line pt-3",
      )}
    >
      {items}
    </div>
  );
};

export default AccountLinks;
