const SETTINGS_KEY = "apex-settings";

export function getSettings() {
  if (typeof window === "undefined") {
    return {
      startingBalance: 10000,
    };
  }

  const data = localStorage.getItem(SETTINGS_KEY);

  return data
    ? JSON.parse(data)
    : {
        startingBalance: 10000,
      };
}

export function saveSettings(settings: any) {
  localStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify(settings)
  );
}