import { useEffect, useRef, useState } from "react";

function Throttling() {
  const scrollContainerRef = useRef(null);
  const lastLoggedAtRef = useRef(0);
  const [scrollPosition, setScrollPosition] = useState(0);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) {
      return undefined;
    }

    const handleScroll = () => {
      const now = Date.now();
      if (now - lastLoggedAtRef.current < 200) {
        return;
      }

      lastLoggedAtRef.current = now;
      const scrollTop = scrollContainer.scrollTop;
      console.log("scrollTop:", scrollTop);
      setScrollPosition(scrollTop);
    };

    scrollContainer.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      scrollContainer.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="container py-3 vh-100">
      <div className="card h-100">
        <div className="card-body d-flex flex-column">
          <h2 className="card-title">Throttling Example</h2>
          <p>
            Throttling lets a frequent scroll event update this value at most
            once every 200 milliseconds.
          </p>
          <p className="mb-3" aria-live="polite">
            Latest logged scroll position:{" "}
            <strong>{scrollPosition}px</strong>
          </p>
          <div
            ref={scrollContainerRef}
            className="flex-grow-1 overflow-auto border rounded p-3"
            aria-label="Scrollable content"
            tabIndex={0}
          >
            {Array.from({ length: 40 }, (_, index) => (
              <p className="mb-3" key={index}>
                Scrollable content item {index + 1}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Throttling;
