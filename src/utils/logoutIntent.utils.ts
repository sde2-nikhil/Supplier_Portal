let userInitiated = false;

export const markUserLogout = () => {
  userInitiated = true;
};

export const clearUserLogout = () => {
  userInitiated = false;
};

export const isUserLogout = () => userInitiated;
