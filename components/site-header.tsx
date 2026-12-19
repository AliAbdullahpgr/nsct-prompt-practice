import Link from "next/link";
import { signOut } from "@/app/actions";

export function SiteHeader({ name }: { name: string }) {
  return (
    <header className="site-header">
      <Link href="/practice">NSCT Part B practice</Link>
      <form action={signOut}>
        <span>{name}</span>
        <button className="text-button">Sign out</button>
      </form>
    </header>
  );
}
