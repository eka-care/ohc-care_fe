import { useEffect, useState } from "react";

import { createHandoffKey, HandoffKey } from "@/crypto";

export type HandoffKeyState =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; key: HandoffKey };

// Made before the click so Start can be a plain link, which no pop-up blocker stops.
export function useHandoffKey(): {
  state: HandoffKeyState;
  renew: () => void;
} {
  const [state, setState] = useState<HandoffKeyState>({ status: "loading" });
  const [round, setRound] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    createHandoffKey()
      .then((key) => {
        if (!cancelled) setState({ status: "ready", key });
      })
      .catch((err) => {
        console.error("create handoff key", err);
        if (!cancelled) setState({ status: "failed" });
      });
    return () => {
      cancelled = true;
    };
  }, [round]);

  return { state, renew: () => setRound((r) => r + 1) };
}
