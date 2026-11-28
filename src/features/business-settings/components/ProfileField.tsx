import { type FC } from "react";

interface ProfileFieldProps {
  label: string;
  value: string;
}

const ProfileField: FC<ProfileFieldProps> = ({ label, value }) => {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-secondary-text">{label}</dt>
      <dd className="mt-1 wrap-break-word text-sm font-medium text-foreground">
        {value}
      </dd>
    </div>
  );
};

export default ProfileField;
