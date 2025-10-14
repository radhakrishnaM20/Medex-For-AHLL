import { useAuth0 } from "@auth0/auth0-react";
import React, { useCallback, useState, useEffect, useRef } from "react";
import jwt_decode from "jwt-decode";
import iamService from "../../services/iam.service";
import { useAppDispatch } from "../../redux/hooks";
import {
  storeDecodedTokenInfo,
  storeLoggedInUserInfo,
} from "../../redux/slices/loggedInUser";
import configService from "../../config";
import LoginPage from "../../pages/login";
import { useRouter } from "next/router";
import { storeLoggedInUserPreferencesInfo } from "../../redux/slices/preferences";
import { PREFERENCE_TYPES } from "../../constants";
import Loader from "../medex_loading_overlay";

export default function withAuthHoc(WrappedComponent: any) {
  return function AuthComponent(props: any) {
    const {
      isAuthenticated,
      isLoading,
      getAccessTokenSilently,
      getIdTokenClaims,
      logout,
    } = useAuth0();
    const dispatch = useAppDispatch();
    const router = useRouter();
    const [loadingOverlay, setLoadingOverlay] = useState(false);
    const [sessionDuration, setSessionDuration] = useState(30 * 60 * 1000);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Session timeout logic (unchanged)
    const resetTimeout = useCallback(() => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (isAuthenticated) {
        timeoutRef.current = setTimeout(() => {
          logout({ returnTo: window.location.origin });
        }, sessionDuration);
      }
    }, [isAuthenticated, sessionDuration, logout]);

    useEffect(() => {
      if (isAuthenticated) {
        resetTimeout();
        const throttled = (...args: any[]) => {
          resetTimeout();
        };
        window.addEventListener("mousemove", throttled);
        window.addEventListener("keypress", throttled);
        return () => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          window.removeEventListener("mousemove", throttled);
          window.removeEventListener("keypress", throttled);
        };
      }
    }, [isAuthenticated, sessionDuration, resetTimeout]);

    // Local login/logout (unchanged)
    const localLogin = useCallback(
      async ({ facilityId, role }: any = {}) => {
        try {
          setLoadingOverlay(true);
          const accessToken = await getAccessTokenSilently({
            audience: configService.getAudience(),
          });
          const idToken = await getIdTokenClaims({
            audience: configService.getAudience(),
          });

          const response = await iamService.getExchangeToken(
            idToken?.__raw!,
            facilityId,
            role
          );
          const decodedTokenInfo = jwt_decode(response.data?.token);

          dispatch(storeLoggedInUserInfo(response.data?.medexResource));
          dispatch(storeDecodedTokenInfo(decodedTokenInfo));

          localStorage.setItem("exchangeToken", response.data?.token);
          localStorage.setItem("auth0AccessToken", accessToken);

          const prefRes = await iamService.getPreferences();
          const sessionPref = prefRes.data?.preferences?.find(
            (p: any) => p?.preferenceType === PREFERENCE_TYPES.SESSION_TIME_OUT
          );
          if (sessionPref?.preferenceInfo?.sessionTimeOut) {
            const minutes = Number(sessionPref.preferenceInfo.sessionTimeOut);
            if (minutes > 0) setSessionDuration(minutes * 60 * 1000);
          }
          dispatch(storeLoggedInUserPreferencesInfo(prefRes.data?.preferences));
        } finally {
          setLoadingOverlay(false);
        }
      },
      [getAccessTokenSilently, getIdTokenClaims, dispatch]
    );

    const clearLocalStorage = useCallback(() => {
      localStorage.removeItem("exchangeToken");
    }, []);

    const localLogout = useCallback(() => {
      clearLocalStorage();
      logout({ returnTo: window.location.origin });
    }, [clearLocalStorage, logout]);

    // WAIT for Auth0 to initialize
    if (isLoading) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-white/80 z-[9999]">
          <Loader />
        </div>
      );
    }

    // Skip auth for print routes
    if (router.pathname.startsWith("/print")) {
      return (
        <WrappedComponent
          onClick={() => setSessionDuration(sessionDuration)}
          localLogin={localLogin}
          localLogout={localLogout}
          clearLocalStorage={clearLocalStorage}
          removeAppshellHtml
          {...props}
        />
      );
    }

    // Auth check AFTER loading
    if (!isAuthenticated) {
      return <LoginPage />;
    }

    // Authenticated → show wrapped component with overlay loader for login
    return (
        <WrappedComponent
          onClick={() => setSessionDuration(sessionDuration)}
          localLogin={localLogin}
          localLogout={localLogout}
          clearLocalStorage={clearLocalStorage}
          {...props}
        />
    );
  };
}
