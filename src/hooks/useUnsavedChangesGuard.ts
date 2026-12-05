import { useCallback, useEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";

export const useUnsavedChangesGuard = (dirty: boolean) => {
  const bypassRef = useRef(false);

  useEffect(() => {
    if (dirty) bypassRef.current = false;
  }, [dirty]);

  const blocker = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) =>
        dirty &&
        !bypassRef.current &&
        currentLocation.pathname !== nextLocation.pathname,
      [dirty],
    ),
  );

  useEffect(() => {
    if (!dirty) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (bypassRef.current) return;

      event.preventDefault();
      (event as { returnValue: string }).returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const allowNavigation = useCallback(() => {
    bypassRef.current = true;
  }, []);

  const stay = useCallback(() => {
    if (blocker.state === "blocked") blocker.reset();
  }, [blocker]);

  const leave = useCallback(() => {
    if (blocker.state === "blocked") blocker.proceed();
  }, [blocker]);

  return { blocked: blocker.state === "blocked", stay, leave, allowNavigation };
};
