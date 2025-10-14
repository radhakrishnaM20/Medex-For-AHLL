import Lottie from "lottie-react";
import hospitalLoader from "../public/animations/advice_for_patients.json";

function OverlayLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-transparent">
      <Lottie
        animationData={hospitalLoader}
        loop
        autoplay
        style={{ width: 240, height: 240 }}
      />
      <p className="mt-4 text-gray-600 font-medium text-base">
        Loading...
      </p>
    </div>
  );
}

export default OverlayLoader;