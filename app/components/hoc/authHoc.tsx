import { useAuth0 } from "@auth0/auth0-react";
import React, { useCallback } from "react";
import jwt_decode from "jwt-decode";
import iamService from "../../services/iam.service";
import { useAppDispatch } from "../../redux/hooks";
import * as packageJson from '../../package.json';
import {
  storeDecodedTokenInfo,
  storeLoggedInUserInfo,
} from "../../redux/slices/loggedInUser";
import configService from "../../config";
import MedeXLoadingOverlay from "../medex_loading_overlay";
import LoginPage from "../../pages/login";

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
      },
      []
    );

    const clearLocalStorage = useCallback(() => {
      localStorage.removeItem("exchangeToken");
    }, []);

    const localLogout = useCallback(() => {
      clearLocalStorage();
      // Logout from Auth0 and redirect back to application
      logout({returnTo: `${window.location.origin}/login`});
    }, []);

    if (isLoading) return <MedeXLoadingOverlay />;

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
