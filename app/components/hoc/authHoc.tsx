import { useAuth0 } from "@auth0/auth0-react";
import React, { useCallback, useState, useEffect, useRef } from "react";
import jwt_decode from "jwt-decode";
import iamService from "../../services/iam.service";
import { useAppDispatch } from "../../redux/hooks";
import packageJson from '../../package.json';
import {
  storeDecodedTokenInfo,
  storeLoggedInUserInfo,
} from "../../redux/slices/loggedInUser";
import configService from "../../config";
import MedeXLoadingOverlay from "../medex_loading_overlay";
import LoginPage from "../../pages/login";
import { useRouter } from "next/router";
import { storeLoggedInUserPreferencesInfo } from "../../redux/slices/preferences";
import { PREFERENCE_TYPES } from "../../constants";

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
    const [SESSION_DURATION, setSESSION_DURATION] = useState(30 * 60 * 1000);
    // let SESSION_DURATION = ; // 30 minutes in milliseconds and it was default

    const timeoutRef: any = useRef(null);
    const resetTimeout = useCallback(() => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (isAuthenticated) {
        timeoutRef.current = setTimeout(() => {
          logout({ returnTo: window.location.origin });
        }, SESSION_DURATION);
      }
    }, [isAuthenticated, SESSION_DURATION, logout]);

    useEffect(() => {
      if (isAuthenticated) {
        resetTimeout();

        const throttledResetTimeout = throttle(resetTimeout, 1000);

        window.addEventListener('mousemove', throttledResetTimeout);
        window.addEventListener('keypress', throttledResetTimeout);

        return () => {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
          window.removeEventListener('mousemove', throttledResetTimeout);
          window.removeEventListener('keypress', throttledResetTimeout);
        };
      }
    }, [isAuthenticated, SESSION_DURATION, resetTimeout]);

    function throttle(func: any, limit: any) {
      let inThrottle: any;
      return function () {
        const args = arguments;
        let context: any;
        if (!inThrottle) {
          func.apply(context, args);
          inThrottle = true;
          setTimeout(() => (inThrottle = false), limit);
        }
      };
    }

    const localLogin = useCallback(

      async ({ facilityId = undefined, role = undefined }) => {

        const accessToken = await getAccessTokenSilently({
          audience: configService.getAudience(),
        });

        const idToken = await getIdTokenClaims({
          audience: configService.getAudience(),
        });
        const response = await iamService.getExchangeToken(
          `${idToken?.__raw}`,
          facilityId,
          role
        );

        const decodedTokenInfo = jwt_decode(response.data?.token);
        dispatch(storeLoggedInUserInfo(response?.data?.medexResource));
        dispatch(storeDecodedTokenInfo(decodedTokenInfo));
        localStorage.setItem("exchangeToken", `${response?.data?.token}`);
        localStorage.setItem("auth0AccessToken", `${accessToken}`);

        const prefRes = await iamService.getPreferences();
        const objSession: any = prefRes.data?.preferences?.filter((objfil: any) => objfil?.preferenceType === PREFERENCE_TYPES?.SESSION_TIME_OUT);
        // console.log(Number(objSession?.[0]?.preferenceInfo?.sessionTimeOut), "objSession?.preferenceInfo?.sessionTimeOut")
        if (objSession?.length > 0) {
          if (Number(objSession?.[0]?.preferenceInfo?.sessionTimeOut) > 0) {
            setSESSION_DURATION(() => (Number(objSession?.[0]?.preferenceInfo?.sessionTimeOut) * 60 * 1000));
          }
        }
        dispatch(storeLoggedInUserPreferencesInfo(prefRes.data?.preferences));
      },
      []
    );

    const clearLocalStorage = useCallback(() => {
      localStorage.removeItem("exchangeToken");
    }, []);

    const localLogout = useCallback(() => {
      clearLocalStorage();
      // Logout from Auth0 and redirect back to application
      
      logout({ returnTo: window.location.origin });

    }, []);

    // useEffect(() => {
    //   if (isAuthenticated) {
    //     localLogin({});
    //   }
    // }, [isAuthenticated]);

    if (isLoading) return <MedeXLoadingOverlay />;

    // skip authentication to print page routes
    const printPageRoutePath = '/print';
    if (printPageRoutePath === router.pathname?.substring(0, printPageRoutePath.length)) {
      return <WrappedComponent onClick={() => setSESSION_DURATION(SESSION_DURATION)}
        localLogin={localLogin}
        localLogout={localLogout}
        clearLocalStorage={clearLocalStorage}
        removeAppshellHtml={true}
        {...props}
      />
    }

    if (!isAuthenticated) {
      return <LoginPage />;
    }

    return (
      isAuthenticated && (
        <WrappedComponent onClick={() => setSESSION_DURATION(SESSION_DURATION)}
          localLogin={localLogin}
          localLogout={localLogout}
          clearLocalStorage={clearLocalStorage}
          useRefreshTokens={true}
          cacheLocation="localstorage"
          {...props}
        />
      )
    );
  };
}

