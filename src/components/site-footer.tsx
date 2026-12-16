import Link from "next/link";
import { Brand } from "@/components/site-header";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Brand light />
          <p>For the love that feels like coming home.</p>
        </div>
        <div className="footer-links">
          <div>
            <h3>Explore</h3>
            <Link href="/discover">Discover people</Link>
            <Link href="/requests">Relationship requests</Link>
            <Link href="/register">Create an account</Link>
          </div>
          <div>
            <h3>Everly</h3>
            <Link href="/#our-story">Our story</Link>
            <a href="mailto:hello@everly.example">Contact</a>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
          <div className="footer-note">
            <span className="footer-sparkle" aria-hidden="true">✦</span>
            <p>Good things take intention.<br />So does finding your person.</p>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Everly. Made for meaningful connections.</span>
        <span className="footer-18">A community for adults 18+</span>
      </div>
    </footer>
  );
}
