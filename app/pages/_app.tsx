import "../styles/globals.scss";
import "tailwindcss/tailwind.css";
import "../styles/Regstration.css";
import type { AppProps } from "next/app";
// import {UserProvider} from "@auth0/nextjs-auth0";
import { Auth0Provider } from "@auth0/auth0-react";
import NProgress from "nprogress";
import Router, { useRouter } from "next/router";
import MedeXAppShell from "../components/medex_app_shell";
import axios from 'axios';
import { store } from '../redux/store'
import { Provider } from 'react-redux'
import configService from "../config";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useEffect, useState } from 'react';
//@ts-ignore
import Bold from "@ckeditor/ckeditor5-basic-styles/src/bold";
//@ts-ignore

import Essentials from "@ckeditor/ckeditor5-essentials/src/essentials";
import { useAppSelector } from "../redux/hooks";
import AfterReduxProvider from "./after_redux_provider";
import { ConfigProvider } from "antd";

// @ts-ignore

if (typeof window !== 'undefined') {
  NProgress.configure({ showSpinner: process.env.SHOW_PROGRESS_BAR === 'true' ? true : false });
  Router.events.on("routeChangeStart", (url) => {
    NProgress.start();
  });

  Router.events.on("routeChangeComplete", () => NProgress.done());
  Router.events.on("routeChangeError", () => NProgress.done());

  // Request interceptor. Do something before request is sent
  axios.interceptors.request.use(function (request) {
    const headers = JSON.parse(JSON.stringify(request.headers));
    // const router = useRouter();
    let token: any;
    token = localStorage.getItem('exchangeToken');
    // unable to update authorization header in request. Hence using below solution
    if (!('Authorization' in headers)) {
      request.headers = { ...request.headers, Authorization: `Bearer ${token}` }
    }
    return request;
  }, function (error) {
    // Do something with request error
    return Promise.reject(error);
  });
}


function MyApp({ Component, pageProps }: AppProps) {
  // const [token, setToken] = useState<string | null>(null);

  // useEffect(() => {
  //   // Only runs on the client side
  //   if (typeof window !== 'undefined') {
  //     const storedToken = localStorage.getItem('exchangeToken');
  //     setToken(storedToken);
  //   }
  // }, []);
  return (
    <Provider store={store}>
      <Auth0Provider
        domain={`${process.env.NEXT_PUBLIC_AUTH0_DOMAIN}`}
        clientId={`${process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID}`}
        redirectUri={`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}`}
        scope={"openid profile email"}
        audience={`${configService.getAudience()}`}
      >
        <ConfigProvider theme={{
        token: {
          fontFamily: "Lato"
        }
      }}>
        <AfterReduxProvider Component={Component} pageProps={pageProps}></AfterReduxProvider>
        </ConfigProvider>
        {/* <MedeXAppShell>
          <Component {...pageProps} />
        </MedeXAppShell> */}
        {/* <ResetPassword /> */}
      </Auth0Provider>
      <ToastContainer />
    </Provider>
  );
}

export default MyApp;
