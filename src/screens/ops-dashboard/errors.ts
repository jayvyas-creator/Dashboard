// Plain-language copy for known error types. The feed only sends the raw type and a time,
// so the meaning and next step are deliberately general: they never name a cause or station.
const ERROR_INFO: Record<string, { title: string; label: string; note: string; meaning: string; action: string }> = {
  OcppStatusNotification: {
    title: 'Charger fault reported',
    label: 'charger fault',
      note: 'Which charger and why is not shown yet',
    meaning: 'A charger reported a problem. Which charger and why is not shown yet.',
    action: 'Open Logs to see which charger and why.',
  },
}
export const errorInfo = (type: string) => ERROR_INFO[type] ?? {
  title: 'Unrecognised error',
  label: 'unrecognised error',
    note: 'Not described in this dashboard yet',
  meaning: 'The system reported an error of a type this dashboard does not describe yet.',
  action: 'Open Logs to see the full details.',
}

export const DETAIL_TITLE = { stations: 'Stations', connectors: 'Connectors', errors: 'Errors' }
export const DETAIL_LINK = { stations: 'Open charging stations', connectors: 'Open charging stations', errors: 'Open logs' }
