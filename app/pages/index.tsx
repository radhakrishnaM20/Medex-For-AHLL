import type {NextPage} from 'next';
import {useUser} from "@auth0/nextjs-auth0";
import {useRouter} from "next/router";
import NProgress from "nprogress";
import LoadingOverlay from "../components/medex_loading_overlay";
import MedeXAppShell from "../components/medex_app_shell";
import Registration from "./registration";

const Home: NextPage = () => {
    const router = useRouter();
    // const {user, error, isLoading} = useUser();

    // if (isLoading) return <div>Loading...</div>;
    // if (error) return <div>{error.message}</div>;

    // if (!user) {
    //     NProgress.start();
    //     router.push('/api/auth/login');
    //     return <LoadingOverlay></LoadingOverlay>;
    // }

    return (
        <div>Home</div>
    )
}

export default Home
