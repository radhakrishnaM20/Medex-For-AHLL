import dynamic from "next/dynamic";
import type { NextPage } from "next";

const HomePage = dynamic(() => import("./home"), { ssr: false });

const Home: NextPage = () => {
  return <HomePage />;
};

export default Home;
