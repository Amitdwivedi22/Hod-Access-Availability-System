import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link to="/" className="text-lg font-bold tracking-[0.18em] text-white drop-shadow-lg sm:text-xl">
          GM University
        </Link>

        <nav className="flex items-center gap-3">
          <Link
            to="/login"
            className="rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-full bg-[#d8a341] px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-[#e6b659]"
          >
            Register
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
