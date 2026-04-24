import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider } from "./hooks/useTheme";
import { Navbar } from "./components/Navbar";
import { BackToTop } from "./components/BackToTop";
import { Footer } from "./components/Footer";
import { ScrollToTop } from "./components/ScrollToTop";
import HomePage from "./pages/Home";
import BlogPage from "./pages/Blog";
import PostPage from "./pages/Post";
import { TagsIndexPage, TagPage } from "./pages/Tags";
import AboutPage from "./pages/About";
import NotFoundPage from "./pages/NotFound";
import "./index.css";
import "highlight.js/styles/github-dark.css";

function AppInner() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <>
      <ScrollToTop />
      <Navbar />
      {isHome ? (
        <Routes>
          <Route path="/" element={<HomePage />} />
        </Routes>
      ) : (
        <>
          <div className="page-wrapper">
            <Routes>
              <Route path="/tech" element={<BlogPage category="tech" />} />
              <Route path="/hidden-worlds" element={<BlogPage category="hidden-worlds" />} />
              <Route path="/blog/:slug" element={<PostPage />} />
              <Route path="/tags" element={<TagsIndexPage />} />
              <Route path="/tags/:tag" element={<TagPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
          <Footer />
        </>
      )}
      {!isHome && <BackToTop />}
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </ThemeProvider>
  );
}