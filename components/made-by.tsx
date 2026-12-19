import Image from "next/image";

const LINKS = [
  { label: "Portfolio", href: "https://ali-abdullah.vercel.app" },
  { label: "Instagram", href: "https://www.instagram.com/ali.breaks.ai/" },
];

/** The maker's links open on hover, and on focus or tap for keyboards and phones. */
export function MadeBy() {
  return (
    <footer className="made-by">
      <Image src="/mnsuam-logo.png" alt="Muhammad Nawaz Shareef University of Agriculture, Multan logo" width={56} height={56} />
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
        <br />
        Department of Computer Science, Muhammad Nawaz Shareef University of Agriculture, Multan
      </p>
    </footer>
  );
}
