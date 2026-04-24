import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./hooks/useTheme";
import { Navbar } from "./components/Navbar";
import HomePage from "./pages/Home";
import BlogPage from "./pages/Blog";
import PostPage from "./pages/Post";
import { TagsIndexPage, TagPage } from "./pages/Tags";
import AboutPage from "./pages/About";
import NotFoundPage from "./pages/NotFound";
import "./index.css";
import "highlight.js/styles/github-dark.css";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Navbar />
        <div className="page-wrapper">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<PostPage />} />
            <Route path="/tags" element={<TagsIndexPage />} />
            <Route path="/tags/:tag" element={<TagPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
