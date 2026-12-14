import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { readError, stripReturnParams } from "@/handoff";
import { returnErrorMessage } from "@/returnErrors";
import { strings } from "@/strings";

interface Props {
  facilityId: string;
  patientId: string;
  encounterId: string;
}

// care_scribe files the note itself and opens the questionnaire; it sends the doctor here only when something went wrong.
export function VaartaReturnPage({
  facilityId,
  patientId,
  encounterId,
}: Props) {
  const encounterPath = `/facility/${facilityId}/patient/${patientId}/encounter/${encounterId}`;
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const started = useRef(false);

  // The params are stripped from the address bar straight away, so a reload doesn't show a stale error.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const search = window.location.search;
    window.history.replaceState(
      null,
      "",
      stripReturnParams(window.location.href),
    );
    const error = readError(search);
    if (error) console.error("vaarta return failed", error.code);
    setMessage(error ? returnErrorMessage(error) : strings.noError);
  }, []);

  return (
    <div className="mx-auto mt-16 max-w-md space-y-4 text-center text-sm">
      <p className="text-red-600">{message}</p>
      <div className="flex justify-center">
        <button
          type="button"
          className="rounded-md border border-gray-300 px-3 py-1.5"
          onClick={() => navigate({ href: `${encounterPath}/updates` })}
        >
          {strings.backToEncounter}
        </button>
      </div>
    </div>
  );
}
