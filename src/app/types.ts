export interface BackButtonConfig {
  to: string;
  label: string;
  replace?: boolean;
}

export interface AuthRouteHandle {
  back?: BackButtonConfig;
}
