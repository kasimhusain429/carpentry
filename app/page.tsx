import ChalkLine from "@/components/ChalkLine";
import Header from "@/components/Header";
import Intro from "@/components/Intro";
import SmoothScroll from "@/components/SmoothScroll";
import BenchMade from "@/components/sections/BenchMade";
import Catalogue from "@/components/sections/Catalogue";
import Enquiry from "@/components/sections/Enquiry";
import Footer from "@/components/sections/Footer";
import Hands from "@/components/sections/Hands";
import Hero from "@/components/sections/Hero";
import Process from "@/components/sections/Process";
import Projects from "@/components/sections/Projects";

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Intro />
      <SmoothScroll />
      <Header />
      <ChalkLine />
      <main id="main">
        <Hero />
        <Projects />
        <Catalogue />
        <BenchMade />
        <Process />
        <Hands />
        <Enquiry />
      </main>
      <Footer />
    </>
  );
}
