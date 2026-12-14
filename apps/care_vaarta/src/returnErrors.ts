import { ScribeError } from "@/handoff";
import { strings } from "@/strings";

// Codes care_scribe sends back when a note can't be filed (care_scribe/api/vaarta_return.py); any other code is Vaarta's own.
const CARE_SCRIBE_MESSAGES: Record<string, string> = {
  forbidden: strings.noPermission,
  no_document: strings.noDocUrl,
  too_many_documents: strings.noteRejected,
  doc_host_not_allowed: strings.noteDownloadFailed,
  doc_fetch_failed: strings.noteDownloadFailed,
  doc_too_large: strings.noteDownloadFailed,
  note_not_encrypted: strings.noteUnreadable,
  key_mismatch: strings.noteUnreadable,
  decrypt_failed: strings.noteUnreadable,
  bundle_invalid: strings.noteRejected,
  invalid_entry: strings.noteRejected,
  document_in_other_encounter: strings.filedElsewhere,
};

export function returnErrorMessage(error: ScribeError): string {
  return (
    CARE_SCRIBE_MESSAGES[error.code] ||
    error.description ||
    strings.scribeRefused
  );
}
