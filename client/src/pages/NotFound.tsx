import { Link } from "react-router-dom";
import { ArrowLeft, Compass, ScanLine } from "lucide-react";
import { buttonStyles } from "../components/Button";

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-[70svh] items-center overflow-hidden">
      <svg
        viewBox="0 0 300 300"
        className="pointer-events-none absolute -right-16 top-1/2 h-[420px] w-[420px] -translate-y-1/2 text-botanical/10"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        aria-hidden
      >
        <path d="M150 290V30" />
        <path d="M150 100c0-40 30-72 78-82-9 46-40 74-78 82Z" />
        <path d="M150 180c0-34-25-62-64-73 7 42 29 64 64 73Z" />
        <path d="M150 235c0-24-18-44-46-52 5 30 20 45 46 52Z" />
      </svg>
      <div className="container-page relative py-20">
        <p className="eyebrow">404 · Off the trail</p>
        <h1 className="mt-3 max-w-xl text-balance text-[40px] leading-[0.98] sm:text-[58px]">
          This path doesn't lead to a plant.
        </h1>
        <p className="mt-4 max-w-md text-[14px] leading-relaxed text-moss">
          The page may have moved, or the link may be incomplete. Head back to the atlas or identify something new.
        </p>
        <div className="mt-7 flex flex-wrap gap-2">
          <Link to="/" className={buttonStyles({ variant: "primary", size: "md" })}>
            <ArrowLeft className="h-4 w-4" /> Back home
          </Link>
          <Link to="/explore" className={buttonStyles({ variant: "secondary", size: "md" })}>
            <Compass className="h-4 w-4" /> Explore plants
          </Link>
          <Link to="/identify" className={buttonStyles({ variant: "ghost", size: "md" })}>
            <ScanLine className="h-4 w-4" /> Identify a plant
          </Link>
        </div>
      </div>
    </div>
  );
}
