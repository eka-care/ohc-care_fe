import { useState } from "react";

import { config } from "@/config";
import { encounterClassLabel, isActiveEncounter } from "@/encounter";
import { buildHandoffUrl } from "@/handoff";
import { HfrIdState, useFacilityHfrId } from "@/hooks/useFacilityHfrId";
import { useHandoff } from "@/hooks/useHandoff";
import { LANGUAGES, TEMPLATES } from "@/scribeOptions";
import { strings } from "@/strings";
import { Encounter } from "@/types";

interface Props {
  encounter: Encounter;
  patientId: string;
  encounterId: string;
}

const HFR_ID_MESSAGES: Partial<Record<HfrIdState["status"], string>> = {
  missing: strings.hfrIdMissing,
  failed: strings.hfrIdLoadFailed,
};

const START_CLASS =
  "rounded-md bg-primary-700 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50";

const SELECT_CLASS =
  "min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm";

export default function VaartaWidget({ encounter }: Props) {
  const [language, setLanguage] = useState(LANGUAGES[0].code);
  const [template, setTemplate] = useState(TEMPLATES[0].id);
  const hfr = useFacilityHfrId(encounter.facility.id);
  const handoff = useHandoff(encounter.id);

  if (!isActiveEncounter(encounter.status)) return null;

  const ready = handoff.state.status === "ready" ? handoff.state.handoff : null;
  const handoffUrl =
    hfr.status === "ready" && ready
      ? buildHandoffUrl(config.vaartaUrl, {
          encounterId: encounter.id,
          hfrId: hfr.hfrId,
          title: `${encounter.patient.name} · ${encounterClassLabel(encounter.encounter_class)}`,
          attendees: [
            `${encounter.patient.name} (patient)`,
            ...encounter.care_team.map(({ member }) =>
              `${member.first_name} ${member.last_name}`.trim(),
            ),
          ].join(", "),
          languageHint: language,
          templates: template,
          callbackUrl: ready.callbackUrl,
          publicKey: ready.publicKey,
        })
      : null;

  // The link opens the new tab itself; that handoff is now spent, so the next Start gets its own.
  // Renewed on a later task so the link is not re-rendered before the browser follows it.
  const start = () => {
    setTimeout(handoff.renew, 0);
  };

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-gray-600">
        {strings.widgetTitle}
      </h2>
      <div className="rounded-xl bg-gray-100 p-1.5">
        <div className="flex flex-col gap-3 rounded-lg bg-white p-3 shadow">
          <p className="text-sm text-gray-600">{strings.widgetHint}</p>
          <div className="flex flex-wrap items-end gap-2">
            <label className="flex min-w-40 flex-1 flex-col gap-1 text-xs font-medium text-gray-700">
              {strings.language}
              <select
                className={SELECT_CLASS}
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-w-40 flex-1 flex-col gap-1 text-xs font-medium text-gray-700">
              {strings.template}
              <select
                className={SELECT_CLASS}
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
              >
                {TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.label}
                  </option>
                ))}
              </select>
            </label>
            {handoffUrl ? (
              <a
                href={handoffUrl}
                target="_blank"
                rel="noopener"
                className={START_CLASS}
                onClick={start}
              >
                {strings.start}
              </a>
            ) : (
              <button type="button" disabled className={START_CLASS}>
                {strings.start}
              </button>
            )}
          </div>
          {HFR_ID_MESSAGES[hfr.status] && (
            <p className="text-sm text-amber-700">
              {HFR_ID_MESSAGES[hfr.status]}
            </p>
          )}
          {handoff.state.status === "failed" && (
            <p className="text-sm text-red-600">{strings.handoffFailed}</p>
          )}
        </div>
      </div>
    </section>
  );
}
