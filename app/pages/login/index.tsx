import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import { useRouter } from "next/router";
import { ArrowCircleRightIcon } from "@heroicons/react/outline";

const Login = () => {
  const router = useRouter();
  const { isAuthenticated, loginWithRedirect } = useAuth0();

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
    <div className="min-h-screen bg-gray-50 flex w-full">
      {/* Left side - Login form (45%) */}
      <div className="lg:w-[45%] bg-[#FAFAFA] md:w-full flex flex-col justify-between px-6 lg:px-20 xl:px-24">
        <div></div>
        <div className="mx-auto w-full max-w-md">
          <img src="/images/AHLL LOGO.png" alt="Logo" className="h-24 mb-4" />
          <h2 className="text-3xl font-extrabold text-gray-900 mb-2">
            Welcome Back
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Sign in to access your One Hub account
          </p>

          <button
            onClick={loginWithRedirect}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-between"
          >
            <span>Sign in</span>
            <ArrowCircleRightIcon className="h-6 w-6" />
          </button>
        </div>
        {/* Footer */}
        <div className="text-center text-gray-500 text-sm">
          <p className="flex flex-col items-center justify-center gap-2">
            <span className="flex items-end gap-2">
                Powered by
                <img
                src="/images/hng_logo.png"
                alt="Company Logo"
                height={40}
                width={110}
                />
            </span>
            <span>
              © 2025 HealthNet Global Pvt. Ltd. | All Rights Reserved.
            </span>
          </p>
        </div>
      </div>
      {/* Right side - Illustration (55%) */}
      <div className="w-[55%] md:none hidden lg:block relative">
        <img
          src="/images/login.svg"
          alt="Login Illustration"
          className="absolute inset-0 h-full w-full object-contain"
        />
      </div>
    </div>
  ) : null;
};

export default Login;
