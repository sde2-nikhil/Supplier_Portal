import { PhoneIcon } from "@/components/ui/icons";
import type { TextFieldProps } from "@/components/ui/TextField";
import TextField from "@/components/ui/TextField";
import { normalizeMobile } from "@/features/auth/auth.utils";
import { type FC } from "react";

interface PhoneInputProps extends Omit<
  TextFieldProps,
  "value" | "onChange" | "type" | "label" | "startAdornment"
> {
  value: string;
  onChange: (digits: string) => void;
  label?: string;
}

const PhoneInput: FC<PhoneInputProps> = ({
  value,
  onChange,
  label = "Mobile number",
  hideLabel = true,
  placeholder = "Enter your mobile number",
  ...props
}) => {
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
        <span className="flex items-center gap-2 text-secondary-text">
          <PhoneIcon className="size-5" />
          <span className="border-r border-border pr-2 text-base font-medium text-foreground">
            +91
          </span>
        </span>
      }
    />
  );
};

export default PhoneInput;
