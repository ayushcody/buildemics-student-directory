import Link from "next/link";
import { currentUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

export default async function Header() {
  const u = await currentUser();
  return (
    <header className="head">
      <div className="wrap head-row">
        <Link href="/" className="brand" aria-label="Buildemics Student Directory, home"><span className="brand-mark" aria-hidden="true" />buildemics<span className="brand-sub">directory</span></Link>
        <nav className="nav" aria-label="Main">
          <Link href="/">Directory</Link>
          {u?.isAdmin && <Link href="/admin">Admin</Link>}
          {u ? (<><Link href="/profile" className="btn btn-primary btn-sm">My profile</Link><LogoutButton /></>) : (<><Link href="/login">Sign in</Link><Link href="/login?mode=signup" className="btn btn-primary btn-sm">Create profile</Link></>)}
        </nav>
      </div>
    </header>
  );
}
