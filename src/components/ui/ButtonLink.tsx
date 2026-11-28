import {
  getButtonClasses,
  type ButtonStyleOptions,
} from "@/styles/buttonStyles";
import { cn } from "@/utils/cn";
import type { FC } from "react";
import { Link, type LinkProps } from "react-router-dom";

interface ButtonLinkProps extends LinkProps, ButtonStyleOptions {}

const ButtonLink: FC<ButtonLinkProps> = ({
  variant,
  size,
  fullWidth,
  className,
  ...props
}) => {
  return (
    <Link
      className={cn(getButtonClasses({ variant, size, fullWidth }), className)}
      {...props}
    />
  );
};

export default ButtonLink;
