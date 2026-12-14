import { useEffect, useState } from "react";

import { careApi } from "@/api";

export interface Handoff {
  publicKey: string;
  callbackUrl: string;
}

export type HandoffState =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; handoff: Handoff };

// care_scribe keeps a handoff for an hour; a fresh one is fetched well before that, so an idle page still starts a live one.
const REFRESH_MS = 30 * 60 * 1000;

// Fetched before the click so Start can be a plain link, which no pop-up blocker stops.
export function useHandoff(encounterId: string): {
  state: HandoffState;
  renew: () => void;
} {
  const [state, setState] = useState<HandoffState>({ status: "loading" });
  const [round, setRound] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    careApi
      .startHandoff(encounterId)
      .then((res) => {
        if (cancelled) return;
        setState({
          status: "ready",
          handoff: {
            publicKey: JSON.stringify(res.public_key),
            callbackUrl: res.callback_url,
          },
        });
      })
      .catch((err) => {
        console.error("start vaarta handoff", err);
        if (!cancelled) setState({ status: "failed" });
      });
    const refresh = setTimeout(() => setRound((r) => r + 1), REFRESH_MS);
    return () => {
      cancelled = true;
      clearTimeout(refresh);
    };
  }, [encounterId, round]);

  return { state, renew: () => setRound((r) => r + 1) };
}
