import { useCallback, useSyncExternalStore } from "react";
import { isInstalledApp } from "@/lib/installed";
import { SLIDES } from "../data/slides";

interface NavState {
  index: number;
  dir: 1 | -1;
}

/**
 * Posisi slide dikelola client-side dan disimpan di history.state, sehingga alamat tetap
 * polos, sementara Back/Forward browser dan refresh berfungsi tanpa reload (PRD §7.3).
 * Link lama ?slide=N masih dibuka di slide tersebut, lalu alamatnya dibersihkan.
 * Disimpan sebagai external store agar aman untuk SSR (server selalu render Cover).
 */
const SERVER_STATE: NavState = { index: 0, dir: 1 };
let state: NavState = SERVER_STATE;
const listeners = new Set<() => void>();
const total = SLIDES.length;

function emit() {
  listeners.forEach((l) => l());
}

function setIndex(next: number) {
  if (next === state.index) return;
  state = { index: next, dir: next > state.index ? 1 : -1 };
  emit();
}

function toIndex(value: unknown): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n < total ? n : 0;
}

function readHistoryIndex(): number {
  return toIndex(window.history.state?.slide);
}

/** Pindahkan ?slide=N dari alamat ke history.state */
function absorbSlideParam() {
  const url = new URL(window.location.href);
  const raw = url.searchParams.get("slide");
  if (raw === null) return;
  url.searchParams.delete("slide");
  window.history.replaceState({ slide: toIndex(raw) }, "", url);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onPop = () => setIndex(readHistoryIndex());
  window.addEventListener("popstate", onPop);
  // sinkron awal: refresh atau link lama
  absorbSlideParam();
  setIndex(readHistoryIndex());
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", onPop);
  };
}

export function useSlideNavigation() {
  const slideCount = total;
  const nav = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );

  const goTo = useCallback((target: number) => {
    const next = Math.min(Math.max(target, 0), total - 1);
    if (next === state.index) return;
    // Di aplikasi terpasang, riwayat dijaga satu entri (replaceState) agar window.close()
    // diizinkan browser. Di tab biasa tetap pushState supaya Back/Forward berfungsi (PRD §7.3).
    if (isInstalledApp()) window.history.replaceState({ slide: next }, "");
    else window.history.pushState({ slide: next }, "");
    setIndex(next);
  }, []);

  return {
    index: nav.index,
    dir: nav.dir,
    goTo,
    next: useCallback(() => goTo(state.index + 1), [goTo]),
    prev: useCallback(() => goTo(state.index - 1), [goTo]),
    isFirst: nav.index === 0,
    isLast: nav.index === slideCount - 1,
  };
}
