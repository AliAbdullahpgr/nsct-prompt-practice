import Link from "next/link";
import { signOut } from "@/app/actions";
import { MadeBy } from "@/components/made-by";

export function SiteHeader({ name, isAdmin = false }: { name: string; isAdmin?: boolean }) {
  return (
    <header className="site-header">
      <Link href="/practice" className="brand">
        NSCT Part B practice
      </Link>
      <MadeBy />
      <form action={signOut}>
        {isAdmin && <Link href="/admin">Admin</Link>}
        <Link href="/profile" className="header-name">
          {name}
        </Link>
        <button className="text-button">Sign out</button>
      </form>
    </header>
  );
}
