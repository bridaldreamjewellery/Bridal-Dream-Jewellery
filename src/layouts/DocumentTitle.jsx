import { useEffect } from "react";

export default function DocumentTitle({ title, children }) {
  useEffect(() => {
    document.title = `${title} | Bridal Dream`;
  }, [title]);

  return children;
}
