// Builds the redirect to the scribe and reads the error care_scribe sends the doctor back with.
const ERROR_PARAM = "error";
const ERROR_DESCRIPTION_PARAM = "error_description";
const RETURN_PARAMS = [ERROR_PARAM, ERROR_DESCRIPTION_PARAM];

export interface HandoffParams {
  encounterId: string;
  hfrId: string;
  title: string;
  attendees: string;
  languageHint: string;
  templates: string;
  callbackUrl: string;
  publicKey: string;
}

// encounter_id is not session_id: session_id pins the scribe's own session id.
// Params go after # so a localhost callback_url never reaches the NHA WAF, which rejects it.
export function buildHandoffUrl(baseUrl: string, p: HandoffParams): string {
  const url = new URL("embed", baseUrl);
  url.hash = new URLSearchParams({
    callback_url: p.callbackUrl,
    title: p.title,
    attendees: p.attendees,
    language_hint: p.languageHint,
    templates: p.templates,
    encounter_id: p.encounterId,
    hfr_id: p.hfrId,
    public_key: p.publicKey,
  }).toString();
  return url.toString();
}

export interface ScribeError {
  code: string;
  description: string;
}

// care_scribe sends the tab here with error when Vaarta refused the handoff or the note could not be filed.
export function readError(search: string): ScribeError | undefined {
  const params = new URLSearchParams(search);
  const code = params.get(ERROR_PARAM);
  if (!code) return undefined;
  return { code, description: params.get(ERROR_DESCRIPTION_PARAM) ?? "" };
}

export function stripReturnParams(href: string): string {
  const url = new URL(href);
  RETURN_PARAMS.forEach((param) => url.searchParams.delete(param));
  return url.toString();
}
