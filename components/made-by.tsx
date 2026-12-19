import Image from "next/image";

const UNIVERSITY = "Muhammad Nawaz Sharif University of Agriculture, Multan";
const LINKS = [
  { label: "Portfolio", href: "https://ali-abdullah-seven.vercel.app" },
  { label: "Instagram", href: "https://www.instagram.com/ali.breaks.ai/" },
];

/** Sits in the navbar on every page. */
export function MadeBy() {
  return (
    <div className="made-by">
      <Image src="/mnsuam-logo.png" alt={`${UNIVERSITY} logo`} width={34} height={34} />
      <div>
        <p className="maker">
          <span>
            Made by <strong>Ali Abdullah</strong>
          </span>
          {LINKS.map(({ label, href }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ))}
        </p>
        <small>Computer Science Department, {UNIVERSITY}</small>
      </div>
    </div>
  );
}
