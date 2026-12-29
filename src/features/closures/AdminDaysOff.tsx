import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { useToast } from "@/components/toast/toastContext";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { useBarbers } from "@/features/booking/queries";
import { ymdInZone } from "@/features/booking/time";
import { closureDayCount, formatClosureRange } from "@/features/shop/closures";
import { cn } from "@/lib/cn";
import {
  useAddClosure,
  useAdminClosures,
  useDeleteClosure,
  type AdminClosure,
} from "./queries";
import {
  closureSavedMessage,
  makeClosureSchema,
  type ClosureValues,
} from "./schemas";
import { ConfirmDelete, PanelHeader } from "../admin/AdminUi";
import { useShopInfo } from "../shop/querys";
import { errorText, saveErrorMessage } from "../admin/shared";
import { SelectField } from "@/components/ui/Control";

export default function AdminDaysOff() {
  const { data, isPending, isError, refetch } = useAdminClosures();

  return (
    <div className="space-y-10">
      <PanelHeader
        title="Days off"
        intro="Close the whole shop for a holiday, or block days for one barber. Customers cannot book those days. Bookings that already exist stay confirmed until you cancel or move them under Appointments."
      />
      <ClosureForm />

      <section aria-labelledby="closures-title">
        <h3 id="closures-title" className="label-mono text-muted">
          Current and upcoming
        </h3>
        <p className="mt-1 text-sm text-muted">
          Days that have passed are not listed.
        </p>
        <div className="mt-4">
          {isPending ? <LoadingRows rows={2} /> : null}
          {isError ? (
            <ErrorNotice what="days off" onRetry={() => void refetch()} />
          ) : null}
          {data && data.length === 0 ? (
            <EmptyNotice>No days off are planned.</EmptyNotice>
          ) : null}
          <ul className="space-y-3">
            {(data ?? []).map((closure) => (
              <li key={closure.id}>
                <ClosureRow closure={closure} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function ClosureForm() {
  const toast = useToast();
  const shop = useShopInfo();
  const barbers = useBarbers();
  const add = useAddClosure();
  const today = ymdInZone(shop.timezone);
  const schema = useMemo(() => makeClosureSchema(today), [today]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClosureValues>({
    resolver: zodResolver(schema),
    defaultValues: { barberId: "", startsOn: "", endsOn: "", reason: "" },
  });

  const onSubmit = handleSubmit((values) =>
    add.mutate(values, {
      onSuccess: (affected) => {
        toast.success(closureSavedMessage(affected), {
          duration: affected > 0 ? 9000 : undefined,
        });
        reset();
      },
      onError: (error) =>
        toast.error(
          /invalid_range/.test(errorText(error))
            ? "Check the dates. The last day must not be before the first, and not in the past."
            : saveErrorMessage(error, "days off"),
        ),
    }),
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="space-y-5 border border-line bg-cream p-5 md:p-6"
    >
      <h3 className="display-md">Add days off</h3>
      <div className="grid gap-5 md:grid-cols-2">
        <SelectField label="Who is off" {...register("barberId")}>
          <option value="whole-shop">Whole shop (holiday)</option>
          {(barbers.data ?? []).map((barber) => (
            <option key={barber.id} value={barber.id}>
              {barber.name}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Reason (optional)"
          hint={
            "Shown on the Visit page for whole-shop closures. Up to 100 characters."
          }
          error={errors.reason?.message}
          {...register("reason")}
        />
        <TextField
          label="First day"
          type="date"
          min={today}
          error={errors.startsOn?.message}
          {...register("startsOn")}
        />
        <TextField
          label="Last day (optional)"
          type="date"
          min={today}
          hint="Leave empty for a single day."
          error={errors.endsOn?.message}
          {...register("endsOn")}
        />
      </div>
      <Button type="submit" disabled={add.isPending}>
        {add.isPending ? "Saving…" : "Add days off"}
      </Button>
    </form>
  );
}

function ClosureRow({ closure }: { closure: AdminClosure }) {
  const toast = useToast();
  const remove = useDeleteClosure();
  const days = closureDayCount(closure.startsOn, closure.endsOn);

  return (
    <div className="border border-line bg-cream p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="display-md">
          {formatClosureRange(closure.startsOn, closure.endsOn)}
        </h4>
        <p className="label-mono text-muted">
          {days} {days === 1 ? "day" : "days"}
        </p>
      </div>
      <p className="mt-1 text-espresso">
        {closure.barberName
          ? `${closure.barberName} is off`
          : "Whole shop closed"}
        {closure.reason ? (
          <span className="text-muted">. {closure.reason}</span>
        ) : null}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <span
          className={cn(
            "label-mono border px-2 py-1",
            closure.affectedCount > 0
              ? "border-burgundy text-burgundy"
              : "border-line text-muted",
          )}
        >
          {closure.affectedCount === 0
            ? "No bookings affected"
            : `${closure.affectedCount} ${closure.affectedCount === 1 ? "booking" : "bookings"} affected`}
        </span>
        {closure.affectedCount > 0 ? (
          <Link
            to="?section=appointments"
            className="label-mono py-2 text-burgundy underline underline-offset-4 hover:text-espresso"
          >
            Review appointments
          </Link>
        ) : null}
        <ConfirmDelete
          name={formatClosureRange(closure.startsOn, closure.endsOn)}
          pending={remove.isPending}
          onConfirm={() =>
            remove.mutate(closure.id, {
              onSuccess: () => toast.success("Days off removed."),
              onError: (error) =>
                toast.error(saveErrorMessage(error, "days off")),
            })
          }
        />
      </div>
    </div>
  );
}
