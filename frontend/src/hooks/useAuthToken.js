import { useEffect } from "react";
import { useAuth } from "@clerk/react";
import { registerAuthTokenGetter } from "../services/api.js";

/**
 * Registers Clerk's session JWT getter with the shared Axios instance
 * so every authenticated request automatically includes `Authorization: Bearer <token>`.
 */
export function useAuthToken() {
  const { getToken, isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      registerAuthTokenGetter(null);
      return undefined;
    }

    registerAuthTokenGetter(() => getToken());
    return () => registerAuthTokenGetter(null);
  }, [getToken, isLoaded, isSignedIn]);
}

export default useAuthToken;
