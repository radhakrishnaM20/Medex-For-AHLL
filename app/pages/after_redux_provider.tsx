import type {NextPage} from 'next';
import { useAppSelector } from '../redux/hooks';
import HomePage from './home';
import MedeXAppShell from "../components/medex_app_shell";
import { useRouter } from 'next/router';
import ResetPassword from './home/resetPassword';

function AfterReduxProvider ({
    Component, pageProps
  }: any) {

    console.log({Component, pageProps})
    const router = useRouter();
    const loggedInUser = useAppSelector((state) => state?.loggedInUserInfo);
    console.log("after redux", loggedInUser, Object.keys(loggedInUser)?.length);
    return (
        <>
       {
         loggedInUser?.isPasswordResetRequired 
         ?
          <ResetPassword>
          <Component {...pageProps}/>
          </ResetPassword>
         :
          <MedeXAppShell>
            <Component {...pageProps} />
          </MedeXAppShell>
       }
    </>    
    
    )
}

export default AfterReduxProvider
