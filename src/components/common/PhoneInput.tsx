import CountryCodeSelect from "@/components/common/CountryCodeSelect";
import type { TextFieldProps } from "@/components/ui/TextField";
import TextField from "@/components/ui/TextField";
import { normalizeMobile } from "@/features/auth/auth.utils";
import { detectCountryIso } from "@/utils/countries.utils";
import { useState, type FC } from "react";

interface PhoneInputProps extends Omit<
  TextFieldProps,
  "value" | "onChange" | "type" | "label" | "startAdornment"
> {
  value: string;
  onChange: (digits: string) => void;
  label?: string;
  country?: string;
  onCountryChange?: (iso: string) => void;
}

const PhoneInput: FC<PhoneInputProps> = ({
  value,
  onChange,
  label = "Mobile number",
  hideLabel = true,
  placeholder = "Enter your mobile number",
  country,
  onCountryChange,
  disabled,
  ...props
}) => {
  const [internalCountry, setInternalCountry] = useState(detectCountryIso);
  const iso = country ?? internalCountry;

  const handleCountryChange = (next: string) => {
    setInternalCountry(next);
    onCountryChange?.(next);
  };

  return (
    <TextField
      {...props}
      label={label}
      hideLabel={hideLabel}
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(normalizeMobile(event.target.value))}
      type="tel"
      name="mobile"
      inputMode="numeric"
      pattern="[0-9]*"
      autoComplete="tel-national"
      enterKeyHint="send"
      spellCheck={false}
      startAdornment={
        <span className="flex items-center border-r border-border pr-2">
          <CountryCodeSelect
            value={iso}
            onChange={handleCountryChange}
            disabled={disabled}
          />
        </span>
      }
    />
  );
};

export default PhoneInput;
