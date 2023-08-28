import type {NextPage} from 'next';
import { useAppSelector } from '../redux/hooks';
import HomePage from './home';
import MedeXAppShell from "../components/medex_app_shell";
import { useRouter } from 'next/router';
import ResetPassword from './home/resetPassword';

function AfterReduxProvider ({
    Component, pageProps
  }: any) {

    const router = useRouter();
    const loggedInUser = useAppSelector((state) => state?.loggedInUserInfo);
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
