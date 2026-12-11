import type { BusinessRequest } from "@/features/business-settings/types";
import type { FieldErrors } from "@/features/purchase-order/types";

interface SubmittableForm<V> {
  submit: (
    validate: (values: V) => FieldErrors<V>,
    send: (values: V) => Promise<unknown>,
    onSuccess: () => void,
  ) => Promise<void>;
}

export const submitRequestForm = <V>(
  form: SubmittableForm<V>,
  validate: (values: V) => FieldErrors<V>,
  onSubmit: (values: V) => Promise<BusinessRequest>,
  onDone: (request: BusinessRequest) => void,
  allowNavigation: () => void,
) => {
  const result: { request?: BusinessRequest } = {};
  void form.submit(
    validate,
    async (values) => {
      result.request = await onSubmit(values);
    },
    () => {
      allowNavigation();
      if (result.request) onDone(result.request);
    },
  );
};
