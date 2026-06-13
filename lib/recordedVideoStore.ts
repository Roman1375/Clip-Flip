// In-memory hand-off for a screen recording moving from RecordScreen to the
// upload page. Both run in the same browser document (client-side navigation),
// so a module-level value is enough — no sessionStorage or blob-URL round-trip.

type RecordedVideo = {
  file: File;
  duration: number;
};

let recordedVideo: RecordedVideo | null = null;

export const setRecordedVideo = (value: RecordedVideo) => {
  recordedVideo = value;
};

// Returns the pending recording (if any) and clears it so it's consumed once.
export const takeRecordedVideo = (): RecordedVideo | null => {
  const value = recordedVideo;
  recordedVideo = null;
  return value;
};
