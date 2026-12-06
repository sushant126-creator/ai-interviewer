import { Link } from "react-router-dom";
import "../styles/footer.css";

const currentYear = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <p className="footer-brand">
            <span className="footer-logo">AI</span> Interview<span>Pro</span>
          </p>
          <p className="footer-text">Practice interviews with instant AI feedback.</p>
        </div>

        <nav className="footer-links" aria-label="Footer">
          <Link to="/">Home</Link>
          <Link to="/past-interviews">Past Interviews</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </div>
      <p className="footer-copy">© {currentYear} InterviewPro. All rights reserved.</p>
    </footer>
  );
}