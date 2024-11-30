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
import { useEffect,useState } from 'react';
//@ts-ignore
import Bold from "@ckeditor/ckeditor5-basic-styles/src/bold";
//@ts-ignore

import Essentials from "@ckeditor/ckeditor5-essentials/src/essentials";
import { useAppSelector } from "../redux/hooks";
import AfterReduxProvider from "./after_redux_provider";

// @ts-ignore

if (typeof window !== 'undefined') {
  NProgress.configure({ showSpinner: process.env.SHOW_PROGRESS_BAR==='true'?true:false });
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
    token = localStorage.getItem('exchangeToken');//'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IkIwNXhaUVVacUFRMnBRb3FqYkVfZ2VNaWZOa1RYTFRyQ0tiWHV6NHRkc00ifQ.eyJpc3MiOiJodHRwczovL2lhbS5wbGF5Lm1lZGVpbnRlZ3JhLmRldiIsInN1YiI6ImF1dGgwfDY1MDFjOWYzZDU3MmEzNDU1ZjJjOGEwMyIsImF1ZCI6Imh0dHBzOi8vcGxheS5tZWRlaW50ZWdyYS5kZXYiLCJhenAiOiJhMjBjOTdhMi0xZGE0LTRhM2ItOThlNS0zY2NhNjA1OGYxOGMiLCJndHkiOiJjbGllbnQtY3JlZGVudGlhbHMiLCJlbWFpbCI6ImJoYXJhdGhjaGFyeS52QGhuZy5jby5pbiIsInNjb3BlcyI6W10sImZhY2lsaXR5Ijp7ImZhY2lsaXR5SWQiOiJtZWRleF9mYWNpbGl0eXwyOWU0NDRmMi05OWYwLTRhNGMtOTBmZC1hMWE1NzE5NGY1ODUiLCJmYWNpbGl0eURpc3BsYXlJZCI6IjYiLCJyZWdpb25JZCI6Im1lZGV4X3JlZ2lvbnw4Njg4M2FkOS1mOTg0LTQ3OTItODJiMi1iZTRkMDQxMjBkOTEiLCJmYWNpbGl0eU5hbWUiOiJBUyBSYW8gTmFnYXIifSwiaHR0cHM6Ly9tZWRlaW50ZWdyYS5hcHAvcm9sZXMiOlsiZmFjaWxpdHlfbWFuYWdlciJdLCJyb2xlIjoiZmFjaWxpdHlfbWFuYWdlciIsImh0dHBzOi8vbWVkZWludGVncmEuYXBwL3VzZXJfbWV0YWRhdGEiOnsiZnVsbE5hbWUiOiJiaGFyYXRoIGNoYXJ5IiwibW9iaWxlTnVtYmVyIjo5OTU5MzMwMzI3LCJhcHBJZCI6ImEyMGM5N2EyLTFkYTQtNGEzYi05OGU1LTNjY2E2MDU4ZjE4YyJ9LCJ1c2VybmFtZSI6ImJoYXJhdGhfY2hhcnkiLCJpYXQiOjE3MjQ2NTEyMjksImV4cCI6MTcyNDczNzYyOX0.MwG8jm9gvqwWPhDALPUQKKdyY22QgvOWzB_95jI1-fvPfBq5oyIWlDNWCDI9RVZzhi7RZRK7OsMqRHbFr0eLfQ'; //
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
        <AfterReduxProvider Component={Component} pageProps={pageProps}></AfterReduxProvider>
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
