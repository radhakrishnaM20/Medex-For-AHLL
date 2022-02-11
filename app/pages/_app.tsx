import "../styles/globals.css";
import "tailwindcss/tailwind.css";
import type { AppProps } from "next/app";
import {UserProvider} from "@auth0/nextjs-auth0";
import NProgress from 'nprogress';
import Router from "next/router";
import Registration from "./registration";
import MedeXAppShell from "../components/medex_app_shell";

// @ts-ignore
NProgress.configure({showSpinner: process.env.SHOW_PROGRESS_BAR});
Router.events.on('routeChangeStart', (url) => {
    console.log(`Loading: ${url}`)
    NProgress.start()
})
Router.events.on('routeChangeComplete', () => NProgress.done())
Router.events.on('routeChangeError', () => NProgress.done())

function MyApp({ Component, pageProps }: AppProps) {
  return (
      // <UserProvider>
          <MedeXAppShell>
              <Component {...pageProps} />
          </MedeXAppShell>
      // </UserProvider>
  );
}

export default MyApp;
