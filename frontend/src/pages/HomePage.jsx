import Navbar from "../components/Navbar";

const HERO_IMAGE_URL =
  "https://gmu.ac.in/assets/imgs/gmu_top.jpg";

function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <section
        className="relative flex min-h-screen items-center overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(4, 16, 27, 0.68) 0%, rgba(4, 16, 27, 0.42) 36%, rgba(4, 16, 27, 0.24) 62%, rgba(4, 16, 27, 0.16) 100%), url(${HERO_IMAGE_URL})`,
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(216,163,65,0.12),transparent_28%),linear-gradient(to_bottom,rgba(2,6,23,0.08),rgba(2,6,23,0.34))]" />

        <div className="hero-fade-in relative z-10 mx-auto w-full max-w-7xl px-6 pt-24 sm:px-8 lg:px-10">
          <div className="max-w-3xl text-left">
            <h1 className="text-5xl font-black tracking-[0.18em] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.58)] sm:text-6xl lg:text-7xl">
              GM UNIVERSITY
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-white/95 drop-shadow-[0_4px_12px_rgba(0,0,0,0.62)] sm:text-xl">
              Welcome to GM University – A hub for Academic prowess and personal growth, cultivating leaders and
              futuristic-thinkers. Ready to explore your Progress?
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
