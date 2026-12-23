import { useEffect, useState } from "react";
import { detectOS, type DeviceOS } from "../../../lib/os";

/**
 * OS perangkat yang membuka brosur.
 * Bernilai `null` saat SSR dan render pertama (menghindari hydration mismatch),
 * lalu terisi setelah mount di browser.
 */
export function useDeviceOS(): DeviceOS | null {
  const [os, setOS] = useState<DeviceOS | null>(null);

  useEffect(() => {
    setOS(detectOS());
  }, []);

  return os;
}
