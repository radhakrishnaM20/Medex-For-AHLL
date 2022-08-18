import { useAuth0 } from "@auth0/auth0-react";
import React, { useCallback } from "react";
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

export default function withAuthHoc(WrappedComponent: any) {
  console.log("Auth hoc rendered");
  console.log("Environment",process.env.NEXT_PUBLIC_MEDE_ENV)
  console.log("App Version:",packageJson.version)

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

    const localLogin = useCallback(
      async ({ facilityId = undefined, role = undefined }) => {
        /*
        const accessToken = await getAccessTokenSilently({
          audience: configService.getAudience(),
        });*/
        const idToken = await getIdTokenClaims({
          audience: configService.getAudience(),
        });
        console.log({ idToken });
        const response = await iamService.getExchangeToken(
          `${idToken?.__raw}`,
          facilityId,
          role
        );
        const decodedTokenInfo = jwt_decode(response.data?.token);
        dispatch(storeLoggedInUserInfo(response.data?.medexResource));
        dispatch(storeDecodedTokenInfo(decodedTokenInfo));
        localStorage.setItem("exchangeToken", `${response.data?.token}`);

        const prefRes = await iamService.getPreferences();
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
      logout({returnTo: `${window.location.origin}`});
    }, []);

    if (isLoading) return <MedeXLoadingOverlay />;
    
    // skip authentication to print page routes
    const printPageRoutePath = '/print';
    if(printPageRoutePath === router.pathname?.substring(0,printPageRoutePath.length)) {
      return <WrappedComponent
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
        <WrappedComponent
          localLogin={localLogin}
          localLogout={localLogout}
          clearLocalStorage={clearLocalStorage}
          {...props}
        />
      )
    );
  };
}
