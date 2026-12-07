import type { RecordError } from "@/components/record/types";
import { toPoError } from "@/features/purchase-order/purchaseOrders.service";
import type { FieldErrors } from "@/features/purchase-order/types";
import { focusFirstError } from "@/features/purchase-order/utils";
import { useCallback, useState } from "react";

export const usePoActionForm = <T extends object>(
  initial: T,
  idPrefix: string,
) => {
  const [initialValues] = useState(initial);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors<T>>({});
  const [error, setError] = useState<RecordError | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const onBusyChange = useCallback((value: boolean) => setUploading(value), []);

  const update = <K extends keyof T>(key: K, value: T[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) =>
      current[key] ? { ...current, [key]: undefined } : current,
    );
    setError(null);
  };

  const submit = async (
    validate: (values: T) => FieldErrors<T>,
    send: (values: T) => Promise<unknown>,
    onSuccess: () => void,
  ) => {
    if (busy) return;
    if (uploading) {
      setError({ message: "Wait for uploads to finish.", stale: false });
      return;
    }
    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    if (focusFirstError(fieldErrors, idPrefix)) return;

    setBusy(true);
    setError(null);
    try {
      await send(values);
      onSuccess();
    } catch (caught) {
      setError(toPoError(caught));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setBusy(false);
    }
  };

  return {
    values,
    errors,
    error,
    busy,
    uploading,
    dirty: JSON.stringify(values) !== JSON.stringify(initialValues),
    update,
    submit,
    onBusyChange,
  };
};
