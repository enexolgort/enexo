import { useActiveHeading } from "../hooks/useActiveHeading";
import type { TocItem } from "../types";

interface TocProps {
  items: TocItem[];
}

export function TableOfContents({ items }: TocProps) {
  const ids = items.map((i) => i.id);
  const activeId = useActiveHeading(ids);

  if (!items.length) return null;

  return (
    <aside className="toc">
      <p className="toc-title">On this page</p>
      <nav>
        <ul className="toc-list">
          {items.map((item) => (
            <li
              key={item.id}
              className={`toc-item toc-level-${item.level} ${
                activeId === item.id ? "toc-active" : ""
              }`}
            >
              <a href={`#${item.id}`} className="toc-link">
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
