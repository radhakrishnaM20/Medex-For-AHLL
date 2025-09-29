import Router from "next/router";
import { Auth0Provider } from "@auth0/auth0-react";
import { ToastContainer } from 'react-toastify';
import type { AppProps } from "next/app";
import { Provider } from 'react-redux';
import NProgress from "nprogress";
import axios from 'axios';

import AfterReduxProvider from "./after_redux_provider";
import { store } from '../redux/store';
import configService from "../config";

import 'react-toastify/dist/ReactToastify.css';
import "../styles/Regstration.css";
import "tailwindcss/tailwind.css";
import "../styles/globals.css";


if (typeof window !== 'undefined') {
  NProgress.configure({ showSpinner: process.env.SHOW_PROGRESS_BAR === 'true' ? true : false });
  Router.events.on("routeChangeStart", (url: any) => {
    NProgress.start();
  });

  Router.events.on("routeChangeComplete", () => NProgress.done());
  Router.events.on("routeChangeError", () => NProgress.done());

  // Request interceptor. Do something before request is sent
  axios.interceptors.request.use(function (request: any) {
    const headers = JSON.parse(JSON.stringify(request.headers));
    // const router = useRouter();
    let token: any;
    token = localStorage.getItem('exchangeToken');
    // unable to update authorization header in request. Hence using below solution
    if (!('Authorization' in headers)) {
      request.headers = { ...request.headers, Authorization: `Bearer ${token}` }
    }
    return request;
  }, function (error: any) {
    return Promise.reject(error);
  });
}


function MyApp({ Component, pageProps }: AppProps) {

  return (
    <Provider store={store}>
      <Auth0Provider
        domain={`${process.env.NEXT_PUBLIC_AUTH0_DOMAIN}`}
        clientId={`${process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID}`}
        redirectUri={`${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}`}
        scope={"openid profile email"}
        audience={`${configService.getAudience()}`}
      >
        <AfterReduxProvider Component={Component} pageProps={pageProps}></AfterReduxProvider>
      </Auth0Provider>
      <ToastContainer />
    </Provider>
  );
}

export default MyApp;
