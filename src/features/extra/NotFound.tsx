import { ROUTES } from "@/constants/routes";
import type { FC } from "react";
import { Link } from "react-router-dom";

const NotFound: FC = () => {
  return (
    <div className="grid min-h-svh place-items-center bg-background p-6 text-center">
      <div>
        <p className="text-5xl font-bold text-foreground">404</p>
        <p className="mt-2 text-secondary-text">This page doesn’t exist.</p>
        <Link
          to={ROUTES.login}
          className="mt-6 inline-block font-semibold text-foreground underline underline-offset-2"
        >
          Go to sign in
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
