import "../styles/globals.css";
import "tailwindcss/tailwind.css";
import "../styles/Regstration.css";
import type { AppProps } from "next/app";
// import {UserProvider} from "@auth0/nextjs-auth0";
import { Auth0Provider } from "@auth0/auth0-react";
import NProgress from "nprogress";
import Router from "next/router";
import MedeXAppShell from "../components/medex_app_shell";
import axios from 'axios';
import { store } from '../redux/store'
import { Provider } from 'react-redux'
import configService from "../config";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
//@ts-ignore
import Bold from "@ckeditor/ckeditor5-basic-styles/src/bold";
//@ts-ignore

import Essentials from "@ckeditor/ckeditor5-essentials/src/essentials";
import { useAppSelector } from "../redux/hooks";
import AfterReduxProvider from "./after_redux_provider";





// @ts-ignore
NProgress.configure({ showSpinner: process.env.SHOW_PROGRESS_BAR });
Router.events.on("routeChangeStart", (url) => {
  console.log(`Loading: ${url}`);
  NProgress.start();
});
Router.events.on("routeChangeComplete", () => NProgress.done());
Router.events.on("routeChangeError", () => NProgress.done());

// Request interceptor. Do something before request is sent
axios.interceptors.request.use(function (request) {
  const headers = JSON.parse(JSON.stringify(request.headers));
  const token = localStorage.getItem('exchangeToken');
  // unable to update authorization header in request. Hence using below solution
  if (!('Authorization' in headers)) {
    request.headers = { ...request.headers, Authorization: `Bearer ${token}` }
  }
  return request;
}, function (error) {
  // Do something with request error
  return Promise.reject(error);
});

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
        <AfterReduxProvider Component = {Component} pageProps = {pageProps}></AfterReduxProvider>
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
