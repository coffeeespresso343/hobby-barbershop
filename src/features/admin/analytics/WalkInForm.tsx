import { useToast } from "@/components/toast/toastContext";
import { useBarbers } from "@/features/booking/queries";
import { useShopInfo } from "@/features/shop/querys";
import { useAddWalkIn } from "./walkInQueries";
import { addDays, ymdInZone } from "@/features/booking/time";
import { useMemo } from "react";
import {
  makeWalkInSchema,
  WALK_IN_MAX_DAYS_BACK,
  walkInErrorMessage,
  type WalkInValues,
} from "./walkInSchema";
import { formatCurrency, minorUnitDigit } from "@/lib/format";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TextField } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/Control";
import { Button } from "@/components/ui/Button";
import { errorText, saveErrorMessage } from "../shared";

const WalkInForm = () => {
  const toast = useToast();
  const shop = useShopInfo();
  const barbers = useBarbers();
  const add = useAddWalkIn(shop.currency);
  const today = ymdInZone(shop.timezone);
  const schema = useMemo(
    () => makeWalkInSchema(today, shop.currency),
    [today, shop.currency],
  );
  const digits = minorUnitDigit(shop.currency) ?? 2;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<WalkInValues>({
    resolver: zodResolver(schema),
    defaultValues: { earnedOn: today, amount: "", barbarId: "", note: "" },
  });

  const onSubmit = handleSubmit((values) =>
    add.mutate(values, {
      onSuccess: () => {
        toast.success(
          `${formatCurrency(Math.round(Number(values.amount) * 10 ** digits), { currency: shop.currency })} walk-in income added.`,
        );
        reset({ ...values, amount: "", note: "" });
      },
      onError: (error) =>
        toast.error(
          walkInErrorMessage(errorText(error)) ??
            saveErrorMessage(error, "walk-in income"),
        ),
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <TextField
          label="Day"
          type="date"
          min={addDays(today, -WALK_IN_MAX_DAYS_BACK)}
          max={today}
          error={errors.earnedOn?.message}
          {...register("earnedOn")}
        />
        <TextField
          label={`Amount (${shop.currency})`}
          inputMode="decimal"
          autoComplete="off"
          error={errors.amount?.message}
          {...register("amount")}
        />
        <SelectField label="Barber" {...register("barbarId")}>
          {(barbers.data ?? []).map((barber) => (
            <option key={barber.id} value={barber.id}>
              {barber.name}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Note (optional)"
          error={errors.note?.message}
          {...register("note")}
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={add.isPending || !isDirty}
      >
        {add.isPending ? "Saving..." : "Add income"}
      </Button>
    </form>
  );
};

export default WalkInForm;
