import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">404</p>
      <h1 className="section__title">That page drifted off.</h1>
      <p className="lead">There&apos;s only one page here, and this isn&apos;t it.</p>
      <Link href="/" className="btn btn--primary">
        Back to the homepage
      </Link>
    </main>
  );
}
