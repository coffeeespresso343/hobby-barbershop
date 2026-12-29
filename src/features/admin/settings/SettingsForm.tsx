import { useToast } from "@/components/toast/toastContext";
import { useSaveSettings, type SettingsRow } from "./queries";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  settingsSchema,
  SLOT_INTERVALS,
  toSettingsPayload,
  type SettingsInput,
  type SettingsValues,
} from "./schemas";
import { useForm } from "react-hook-form";
import { DEFAULT_CURRENCY } from "@/lib/format";
import { errorText, saveErrorMessage } from "../shared";
import { TextField } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/Control";
import { Button } from "@/components/ui/Button";

export function SettingsForm({ row }: { row: SettingsRow }) {
  const toast = useToast();
  const save = useSaveSettings();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsInput, unknown, SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      shopName: row.shop_name,
      city: row.city,
      addressLine1: row.address_line1,
      addressLine2: row.address_line2,
      phone: row.phone,
      email: row.email,
      tiktokUrl: row.tiktok_url,
      facebookUrl: row.facebook_url,
      telegramUrl: row.telegram_url,
      timezone: row.timezone,
      currency: row.currency ?? DEFAULT_CURRENCY,
      slotInterval: String(row.slot_interval_minutes),
      leadMinutes: String(row.booking_lead_minutes),
      windowDays: String(row.booking_window_days),
      cancelCutoffMinutes: String(row.cancel_cutoff_minutes),
    },
  });

  const zones =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : [];

  const onSubmit = handleSubmit((values) =>
    save.mutate(toSettingsPayload(values), {
      onSuccess: () => {
        reset(values);
        toast.success("Shop settings saved.");
      },
      onError: (error) =>
        toast.error(
          /time zone/i.test(errorText(error))
            ? "The database does not recognise that time zone name."
            : saveErrorMessage(error, "settings"),
        ),
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-3xl space-y-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Shop name"
          error={errors.shopName?.message}
          {...register("shopName")}
        />
        <TextField
          label="City"
          error={errors.city?.message}
          {...register("city")}
        />
        <TextField
          label="Address line 1"
          error={errors.addressLine1?.message}
          {...register("addressLine1")}
        />
        <TextField
          label="Address line 2"
          error={errors.addressLine2?.message}
          {...register("addressLine2")}
        />
        <TextField
          label="Phone"
          type="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <TextField
          label="Email"
          type="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          label="Tiktok link"
          inputMode="url"
          placeholder="https://tiktok.com/…"
          error={errors.tiktokUrl?.message}
          {...register("tiktokUrl")}
        />
        <TextField
          label="Facebook link"
          inputMode="url"
          placeholder="https://facebook.com/…"
          error={errors.facebookUrl?.message}
          {...register("facebookUrl")}
        />
        <TextField
          label="Telegram link"
          inputMode="url"
          placeholder="https://t.me/…"
          error={errors.telegramUrl?.message}
          {...register("telegramUrl")}
        />
      </div>

      <fieldset className="space-y-5 rounded-2xl border border-line p-5">
        <legend className="label-mono px-2 text-burgundy">Region</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <TextField
              label="Time zone"
              list="timezone-options"
              autoComplete="off"
              error={errors.timezone?.message}
              hint="Opening hours and slot times use this zone."
              {...register("timezone")}
            />
            <datalist id="timezone-options">
              {zones.map((z) => (
                <option key={z} value={z} />
              ))}
            </datalist>
          </div>
          <TextField
            label="Currency code"
            maxLength={3}
            autoComplete="off"
            error={errors.currency?.message}
            hint="Prices are stored in this currency. Changing it does not convert existing prices."
            {...register("currency")}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-5 rounded-2xl border border-line p-5">
        <legend className="label-mono px-2 text-burgundy">Booking rules</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            label="Time between start times"
            error={errors.slotInterval?.message}
            {...register("slotInterval")}
          >
            {SLOT_INTERVALS.map((m) => (
              <option key={m} value={m}>
                {m} minutes
              </option>
            ))}
          </SelectField>
          <TextField
            label="Notice needed (minutes)"
            inputMode="numeric"
            error={errors.leadMinutes?.message}
            hint="Customers cannot book a time sooner than this."
            {...register("leadMinutes")}
          />
          <TextField
            label="Book ahead (days)"
            inputMode="numeric"
            error={errors.windowDays?.message}
            hint="How far into the future customers can book."
            {...register("windowDays")}
          />
          <TextField
            label="Cancel until (minutes before)"
            inputMode="numeric"
            error={errors.cancelCutoffMinutes?.message}
            hint="After this, customers must call the shop."
            {...register("cancelCutoffMinutes")}
          />
        </div>
      </fieldset>

      <Button
        type="submit"
        disabled={!isDirty || save.isPending}
        className="w-full"
      >
        {save.isPending ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}
