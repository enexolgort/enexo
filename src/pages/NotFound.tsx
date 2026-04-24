import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="not-found-inner">
        <div className="not-found-code">404</div>
        <h1 className="not-found-title">Page not found</h1>
        <p className="not-found-desc">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="hero-actions" style={{ justifyContent: "center" }}>
          <Link to="/" className="btn btn-primary">Go home</Link>
          <Link to="/blog" className="btn btn-ghost">Browse posts →</Link>
        </div>
      </div>
    </main>
  );
}
