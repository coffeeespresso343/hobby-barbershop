import { Button } from "@/components/ui/Button";
import { FormMessage, TextField } from "@/components/ui/Field";
import { useAuth } from "./authContext";
import { useForm } from "react-hook-form";
import { profileSchema, type ProfileValues } from "./schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader } from "lucide-react";
import { useUpdateProfile } from "./profile";
import { useToast } from "@/components/toast/toastContext";

const ProfileForm = ({ onCancel }: { onCancel: () => void }) => {
  const { user, profile } = useAuth();
  const update = useUpdateProfile();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile?.fullName,
      phone: profile?.phone,
    },
  });

  const onSubmit = handleSubmit((values) => {
    update.mutate(values, {
      onSuccess: (saved) => {
        reset({
          fullName: saved.fullName,
          phone: saved.phone,
        });
        toast.success("Your details are saved.");
        onCancel();
      },
      onError: () => {
        toast.error(
          "Failed to update details. Please check your connection and try again.",
        );
      },
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-md" noValidate>
      {update.isError && (
        <FormMessage tone="error">
          We could not save your details. Please try again.
        </FormMessage>
      )}
      {update.isSuccess && !isDirty && (
        <FormMessage tone="success">Your details are updated.</FormMessage>
      )}
      <TextField label="Email" value={user?.email} />
      <TextField
        label="Full name"
        autoComplete="name"
        {...register("fullName")}
        error={errors.fullName?.message}
      />
      <TextField
        label="Phone"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        {...register("phone")}
        error={errors.phone?.message}
      />

      <div className="flex items-end justify-end gap-4">
        <Button onClick={onCancel} variant="secondary">
          Cancel
        </Button>

        <Button type="submit" disabled={update.isPending || !isDirty}>
          {update.isPending ? (
            <>
              <Loader size={14} className="animate-spin" />
              Updating...
            </>
          ) : (
            "Update details"
          )}
        </Button>
      </div>
    </form>
  );
};

export default ProfileForm;
