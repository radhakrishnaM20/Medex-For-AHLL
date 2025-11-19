import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import { useRouter } from "next/router";
import { ArrowCircleRightIcon } from "@heroicons/react/outline";
import { message } from "antd";

const Login = () => {
  const router = useRouter();
  const { isAuthenticated, error, loginWithRedirect } = useAuth0();

  useEffect(() => {
    if (!router.isReady) return;
    const { success } = router.query;
    if (success === "true") {
      message.success(`You can now login to the application with the new password.`, 2);
    }
  }, [router.isReady, router.query]);

  useEffect(() => {
    if (!error) return;
    message.error(
      `Authentication Error: ${error?.message || "Unknown error"}`,
      5
    );
  }, [error]);

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    } else {
      if (window.location.pathname !== "/login") {
        router.push("/login");
      }
    }
  }, [isAuthenticated]);

  return !isAuthenticated ? (
    <div className="min-h-screen bg-[#00897b] flex">
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div>
            <img
              className="h-24 w-auto mb-12"
              src="/ahll_logo_white.png"
              alt="Workflow"
            />
            {/* <p className="mt-2 text-sm text-gray-600">
                            Or{' '}
                            <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                                Request Administrator for access
                            </a>
                        </p> */}
          </div>
          <div
            className="h-32 w-full p-8 flex flex-row justify-between center bg-white rounded-3xl pt-8 pb-8 cursor-pointer"
            onClick={loginWithRedirect}
          >
            <div>
              <h2 className="text-xl text-gray-900">Sign in to</h2>
              <h2 className="text-xl text-gray-900 font-extrabold text-3xl">
                One Hub
              </h2>
            </div>

            <div className="pt-6">
              <ArrowCircleRightIcon className="h-8"></ArrowCircleRightIcon>
            </div>
          </div>
        </div>
      </div>
      <div className="hidden lg:block relative w-0 flex-1">
        <img
          className="absolute inset-0 h-full w-full object-cover"
          src="/images/banner.svg"
          alt=""
        />
      </div>
    </div>
  ) : null;
};

export default Login;
