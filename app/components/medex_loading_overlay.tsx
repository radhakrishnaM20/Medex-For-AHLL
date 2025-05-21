import { DotLottieReact } from "@lottiefiles/dotlottie-react";

export default function MedeXLoadingOverlay({ children }: any) {
  return (
    <div
      className="fixed inset-0 z-50 bg-transparent flex flex-col items-center justify-center"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }} // semi-transparent black background only
    >
      <div style={{ width: 240, height: 240, marginBottom: 16 }}>
        <DotLottieReact
          src="/animations/Animation - 1747826134777.lottie"
          autoplay
          loop
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      <h2 className="text-center text-gray-900 text-xl font-semibold">Loading...</h2>
      <p className="w-1/3 text-center text-gray-900">
        This may take a few seconds.
      </p>
    </div>
  );
}
