import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  const { pathname } = useLocation();

  // Reset to 0 on every navigation
  useEffect(() => {
    setProgress(0);
  }, [pathname]);

  useEffect(() => {
    function update() {
      const el = document.documentElement;
      const scrollTop    = el.scrollTop || document.body.scrollTop;
      const scrollHeight = el.scrollHeight - el.clientHeight;
      setProgress(scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0);
    }

    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className="reading-progress-track">
      <div
        className="reading-progress-bar"
        style={{ width: `${progress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      />
    </div>
  );
}