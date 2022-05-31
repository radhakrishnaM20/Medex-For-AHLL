import type { NextPage } from 'next'
import Head from 'next/head'
import Image from 'next/image'
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect } from 'react';
import NProgress from "nprogress";
import {useRouter} from "next/router";


const Login = () => {
    const router = useRouter();
    const {
        isAuthenticated,
        loginWithRedirect,
    } = useAuth0();

    useEffect(()=>{
        if(isAuthenticated) {
            router.push('/');
        }else{
            if(window.location.pathname !== '/login'){
                router.push('/login')
            }
        }
    },[isAuthenticated])
    return !isAuthenticated ? (
        <div className="min-h-screen bg-white flex">
            <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
                <div className="mx-auto w-full max-w-sm lg:w-96">
                    <div>
                        <img
                            className="h-12 w-auto"
                            src="/hng_logo.png"
                            alt="Workflow"
                           
                        />
                        <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Sign in to your account</h2>
                        {/* <p className="mt-2 text-sm text-gray-600">
                            Or{' '}
                            <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                                Request Administrator for access
                            </a>
                        </p> */}
                    </div>
                    <div className="pt-8 pb-8">
                        <button
                            type="submit"
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            onClick={loginWithRedirect}
                        >
                            Sign in
                        </button>
                    </div>
                </div>
            </div>
            <div className="hidden lg:block relative w-0 flex-1">
                <img
                    className="absolute inset-0 h-full w-full object-cover"
                    src="/file_monitoring.jpeg"
                    alt=""
                />
            </div>
        </div>
    ) : null
}

export default Login
