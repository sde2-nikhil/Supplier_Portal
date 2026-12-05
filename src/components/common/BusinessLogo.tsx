import Avatar, { type AvatarSize } from "@/components/ui/Avatar";
import { IMAGE_STORAGE_KEYS } from "@/constants/storage.keys";
import { useAuth } from "@/hooks/useAuth";
import { useStoredImage } from "@/hooks/useStoredImage";
import { cn } from "@/utils/cn";
import { type FC } from "react";

interface BusinessLogoProps {
  business: { name: string; country: string };
  size?: AvatarSize;
  className?: string;
}

const BusinessLogo: FC<BusinessLogoProps> = ({
  business,
  size = "md",
  className,
}) => {
  const { session } = useAuth();
  const { src } = useStoredImage(
    session
      ? IMAGE_STORAGE_KEYS.businessLogo(session.user.mobile, business)
      : null,
  );

  return (
    <Avatar
      name={business.name}
      src={src}
      size={size}
      className={cn("rounded-lg", className)}
    />
  );
};

export default BusinessLogo;
