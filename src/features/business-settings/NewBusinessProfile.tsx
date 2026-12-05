import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type SyntheticEvent,
} from "react";
import type {
  BusinessCreatedLocationState,
  BusinessProfileField,
  CreateBusinessProfileInput,
} from "@/features/business-settings/types";
import { useAuth } from "@/hooks/useAuth";
import { useBlocker, useLocation, useNavigate } from "react-router-dom";
import {
  BUSINESS_PROFILE_TAB_URL,
  FIELD_LIMITS,
  FIELD_ORDER,
  INITIAL_VALUES,
  REQUIRED_FIELDS,
} from "@/features/business-settings/constants";
import {
  cleanText,
  hasErrors,
  isFormDirty,
  isNewBusinessLocationState,
  validateBusinessProfile,
} from "@/features/business-settings/utils";
import { businessSerivce } from "@/features/business-settings/business.service";
import { PAGE_MAX_WIDTH } from "@/components/layout/layout";
import { ArrowLeftIcon } from "@/components/ui/icons";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/common/PageHeader";
import Alert from "@/components/ui/Alert";
import FormSection from "@/components/common/FormSection";
import TextField from "@/components/ui/TextField";
import CountrySelectField from "@/components/common/CountrySelectField";
import TextAreaField from "@/components/ui/TextAreaField";
import CurrencyPicker from "@/components/common/CurrencyPicker";
import { cn } from "@/utils/cn";
import BusinessPreviewCard from "@/features/business-settings/components/BusinessPreviewCard";
import LeaveConfirmDialog from "@/components/modal/common/LeaveConfirmDialog";

type Touched = Partial<Record<BusinessProfileField, boolean>>;

const NewBusinessProfile: FC = () => {
  const { session, switchSupplier } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef<HTMLFormElement>(null);

  const allowLeaveRef = useRef(false);

  const [values, setValues] =
    useState<CreateBusinessProfileInput>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Touched>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const cameFromSettings = isNewBusinessLocationState(location.state);

  const activeSupplier = useMemo(
    () =>
      session
        ? {
            ...session.supplier,
            id: `${session.supplier.name}:${session.supplier.country}`,
          }
        : null,
    [session],
  );

  const knownProfiles = useMemo(
    () =>
      session && activeSupplier
        ? businessSerivce.getKnownProfiles(session.user.mobile, activeSupplier)
        : [],
    [session, activeSupplier],
  );

  const errors = useMemo(
    () => validateBusinessProfile(values, knownProfiles),
    [values, knownProfiles],
  );
  const dirty = isFormDirty(values);

  const requiredDone = REQUIRED_FIELDS.filter(
    (field) => cleanText(values[field]) && !errors[field],
  ).length;

  const fieldError = (field: BusinessProfileField) =>
    touched[field] || submitAttempted ? errors[field] : undefined;

  const sectionComplete = (fields: BusinessProfileField[]) =>
    fields.every((field) => !errors[field]) &&
    fields
      .filter((field) => REQUIRED_FIELDS.includes(field))
      .every((field) => cleanText(values[field]));

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !allowLeaveRef.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const goBack = () => {
    const historyIndex =
      (window.history.state as { idx?: number } | null)?.idx ?? 0;

    if (cameFromSettings && historyIndex > 0) {
      navigate(-1);
    } else {
      navigate(BUSINESS_PROFILE_TAB_URL, { replace: true });
    }
  };

  const update = <K extends BusinessProfileField>(
    key: K,
    value: CreateBusinessProfileInput[K],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (formError) setFormError("");
  };

  const touch = (key: BusinessProfileField) =>
    setTouched((current) =>
      current[key] ? current : { ...current, [key]: true },
    );

  const focusFirstInvalid = () => {
    const first = FIELD_ORDER.find((field) => errors[field]);
    if (!first) return;
    const element = formRef.current?.querySelector<HTMLElement>(
      `[name="${first}"]`,
    );
    element?.focus();
    element?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || !session || !activeSupplier) return;

    setSubmitAttempted(true);
    setFormError("");

    if (hasErrors(errors)) {
      focusFirstInvalid();
      return;
    }

    setSaving(true);

    try {
      const profile = businessSerivce.createProfile(
        session.user.mobile,
        values,
        activeSupplier,
      );

      allowLeaveRef.current = true;
      switchSupplier(profile);
      navigate(BUSINESS_PROFILE_TAB_URL, {
        replace: true,
        state: {
          createdBusiness: profile.name,
        } satisfies BusinessCreatedLocationState,
      });
    } catch (caught) {
      setFormError(
        caught instanceof Error
          ? caught.message
          : "The business profile could not be created. Try again.",
      );
      setSaving(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (!session) return null;

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <div
      className={`mx-auto space-y-6 ${PAGE_MAX_WIDTH} motion-safe:animate-fade-up`}
    >
      <title>Add business · Supplier Portal</title>

      <Button onClick={goBack} variant="secondary">
        <ArrowLeftIcon className="size-4" />
        Back to business settings
      </Button>

      <PageHeader
        eyebrow="Business profiles"
        title="Add a new business"
        description="Create a separate profile for another legal business. You can switch between profiles at any time."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          aria-busy={saving || undefined}
          className="min-w-0 space-y-5"
        >
          {formError && (
            <Alert className="motion-safe:animate-fade-in">{formError}</Alert>
          )}

          {submitAttempted && errorCount > 0 && !formError && (
            <Alert className="motion-safe:animate-fade-in">
              {errorCount === 1
                ? "1 field needs your attention."
                : `${errorCount} fields need your attention.`}
            </Alert>
          )}

          <fieldset disabled={saving} className="min-w-0 space-y-5">
            <FormSection
              step={1}
              title="Business identity"
              description="Use the details exactly as they appear on your registration documents."
              complete={sectionComplete([
                "name",
                "country",
                "registrationIdentifier",
                "capability",
              ])}
              className="motion-safe:animate-fade-up motion-safe:[animation-delay:60ms]"
            >
              <TextField
                label="Legal business name *"
                name="name"
                autoComplete="organization"
                maxLength={FIELD_LIMITS.name}
                required
                placeholder="e.g. Shenzhen Nova Energy Co., Ltd."
                value={values.name}
                error={fieldError("name")}
                onChange={(event) => update("name", event.target.value)}
                onBlur={() => touch("name")}
              />
              <CountrySelectField
                label="Country of registration *"
                name="country"
                required
                value={values.country}
                error={fieldError("country")}
                onChange={(value) => {
                  update("country", value);
                  touch("country");
                }}
                onBlur={() => touch("country")}
              />
              <TextField
                label="Registration identifier"
                name="registrationIdentifier"
                maxLength={FIELD_LIMITS.registrationIdentifier}
                placeholder="e.g. GSTIN, VAT or company number"
                hint="Optional. Speeds up ARB verification."
                value={values.registrationIdentifier}
                error={fieldError("registrationIdentifier")}
                onChange={(event) =>
                  update("registrationIdentifier", event.target.value)
                }
                onBlur={() => touch("registrationIdentifier")}
              />
              <div className="sm:col-span-2">
                <TextAreaField
                  label="What this business supplies"
                  name="capability"
                  maxLength={FIELD_LIMITS.capability}
                  showCount
                  placeholder="e.g. Lithium battery packs, solar inverters and installation services"
                  value={values.capability}
                  onChange={(event) => update("capability", event.target.value)}
                  onBlur={() => touch("capability")}
                  aria-invalid={fieldError("capability") ? true : undefined}
                />
                {fieldError("capability") && (
                  <p className="mt-1 text-xs text-danger">
                    {fieldError("capability")}
                  </p>
                )}
              </div>
            </FormSection>

            <FormSection
              step={2}
              title="Primary contact"
              description="Who ARB should contact about orders and verification for this business."
              complete={sectionComplete(["contactName", "contactEmail"])}
              className="motion-safe:animate-fade-up motion-safe:[animation-delay:120ms]"
            >
              <TextField
                label="Contact name *"
                name="contactName"
                autoComplete="name"
                maxLength={FIELD_LIMITS.contactName}
                required
                placeholder="Full name"
                value={values.contactName}
                error={fieldError("contactName")}
                onChange={(event) => update("contactName", event.target.value)}
                onBlur={() => touch("contactName")}
              />
              <TextField
                label="Business email *"
                name="contactEmail"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={FIELD_LIMITS.contactEmail}
                required
                placeholder="name@company.com"
                value={values.contactEmail}
                error={fieldError("contactEmail")}
                onChange={(event) => update("contactEmail", event.target.value)}
                onBlur={() => touch("contactEmail")}
              />
            </FormSection>

            <FormSection
              step={3}
              title="Payments"
              description="The currency you invoice ARB in by default. You can change it later."
              complete
              className="motion-safe:animate-fade-up motion-safe:[animation-delay:180ms]"
            >
              <CurrencyPicker
                name="currency"
                value={values.currency}
                onChange={(value) => update("currency", value)}
              />
            </FormSection>
          </fieldset>

          <div
            className={cn(
              "flex flex-col-reverse gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5",
              "motion-safe:animate-fade-up motion-safe:[animation-delay:240ms]",
            )}
          >
            <p className="text-xs text-secondary-text">
              * Required. New profiles start as{" "}
              <span className="font-medium text-foreground">Under review</span>{" "}
              until ARB verifies them.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:shrink-0">
              <Button
                variant="secondary"
                disabled={saving}
                onClick={goBack}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={saving}
                className="w-full sm:w-auto"
              >
                {saving ? "Creating…" : "Create and switch"}
              </Button>
            </div>
          </div>
        </form>

        <aside
          aria-label="Profile preview"
          className="min-w-0 motion-safe:animate-fade-up motion-safe:[animation-delay:120ms] lg:sticky lg:top-40"
        >
          <BusinessPreviewCard
            values={values}
            completed={requiredDone}
            total={REQUIRED_FIELDS.length}
          />
        </aside>
      </div>

      <LeaveConfirmDialog
        open={blocker.state === "blocked"}
        onStay={() => blocker.reset?.()}
        onLeave={() => blocker.proceed?.()}
      />
    </div>
  );
};

export default NewBusinessProfile;
