import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Batas bawah skala; di bawah ini teks terlalu kecil, jadi sisanya boleh digulir. */
const MIN_SCALE = 0.62;
/**
 * Hanya tablet (lebar >= 600px, termasuk iPad mini 744-756px) yang cukup tinggi.
 * HP portrait dan HP landscape (tinggi kecil) dibiarkan apa adanya.
 */
const TABLET_QUERY = "(min-width: 600px) and (min-height: 700px)";

/** Elemen terdekat yang bisa digulir secara vertikal. */
function scrollParentOf(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const overflow = getComputedStyle(p).overflowY;
    if (overflow === "auto" || overflow === "scroll") return p;
  }
  return null;
}

/**
 * Jarak vertikal el dari tepi atas isi ancestor (px). Memakai offsetTop, bukan
 * getBoundingClientRect, agar animasi masuk (translate) tidak ikut terhitung.
 * Bila ancestor bukan offsetParent (tidak ber-position), dianggap 0.
 */
function offsetWithin(el: HTMLElement, ancestor: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return node === ancestor ? top : 0;
}

/**
 * Di tablet, memperkecil isi secukupnya agar muat di tinggi area gulir induknya,
 * sehingga slide tidak perlu digulir. Bila sudah muat, skala tetap 1.
 * `reserve` = ruang (px) di bawah isi yang harus tetap kosong (mis. di atas navigasi).
 */
export function FitHeight({
  children,
  reserve = 0,
}: {
  children: ReactNode;
  reserve?: number;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, height: 0 });

  useIsoLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const scroller = scrollParentOf(outer);
    const media = window.matchMedia(TABLET_QUERY);

    const measure = () => {
      if (!media.matches || !scroller) {
        setFit((prev) => (prev.scale === 1 ? prev : { scale: 1, height: 0 }));
        return;
      }
      // offsetHeight tidak terpengaruh transform, jadi ini tinggi alami isi
      const natural = inner.offsetHeight;
      const available =
        scroller.clientHeight - offsetWithin(outer, scroller) - reserve;
      const scale =
        natural > 0 ? Math.min(1, Math.max(MIN_SCALE, available / natural)) : 1;
      setFit((prev) =>
        Math.abs(prev.scale - scale) < 0.002 &&
        Math.abs(prev.height - natural * scale) < 1
          ? prev
          : { scale, height: natural * scale },
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(inner);
    if (scroller) observer.observe(scroller);
    media.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", measure);
    };
  }, [reserve]);

  const scaled = fit.scale < 1;

  return (
    <div ref={outerRef} style={scaled ? { height: fit.height } : undefined}>
      <div
        ref={innerRef}
        style={
          scaled
            ? { transform: `scale(${fit.scale})`, transformOrigin: "top center" }
            : undefined
        }
        className="motion-safe:transition-transform motion-safe:duration-300"
      >
        {children}
      </div>
    </div>
  );
}
