import Image from "next/image";

const UNIVERSITY = "Muhammad Nawaz Shareef University of Agriculture, Multan";
const LINKS = [
  { label: "Portfolio", href: "https://ali-abdullah.vercel.app" },
  { label: "Instagram", href: "https://www.instagram.com/ali.breaks.ai/" },
];

/** Sits in the navbar. The maker's links open on hover, and on focus or tap for keyboards and phones. */
export function MadeBy() {
  return (
    <div className="made-by" title={`Department of Computer Science, ${UNIVERSITY}`}>
      <Image src="/mnsuam-logo.png" alt={`${UNIVERSITY} logo`} width={34} height={34} />
      <p>
        Made by{" "}
        <span className="maker">
          <button type="button" className="maker-name">
            Ali Abdullah
          </button>
          <span className="maker-card">
            {LINKS.map(({ label, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                {label}
              </a>
            ))}
          </span>
        </span>
        <small>Dept. of Computer Science, MNSUAM</small>
      </p>
    </div>
  );
}
