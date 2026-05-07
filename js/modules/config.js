/* ===== CONFIG MODULE ===== */
const Config = (() => {
  const KEYS = {
    API_URL: 'chronicle_api_url',
    CLOUD_NAME: 'chronicle_cloud_name',
    UPLOAD_PRESET: 'chronicle_upload_preset',
    THEME: 'chronicle_theme',
    SESSION: 'chronicle_gym_session',
  };

  const defaults = {
    apiUrl: '',
    cloudName: '',
    uploadPreset: '',
    theme: 'dark',
  };

  const get = (key) => {
    try { return localStorage.getItem(key); } catch { return null; }
  };

  const set = (key, val) => {
    try { localStorage.setItem(key, val); } catch {}
  };

  return {
    KEYS,
    getApiUrl: () => get(KEYS.API_URL) || defaults.apiUrl,
    getCloudName: () => get(KEYS.CLOUD_NAME) || defaults.cloudName,
    getUploadPreset: () => get(KEYS.UPLOAD_PRESET) || defaults.uploadPreset,
    getTheme: () => get(KEYS.THEME) || defaults.theme,

    setApiUrl: (v) => set(KEYS.API_URL, v),
    setCloudName: (v) => set(KEYS.CLOUD_NAME, v),
    setUploadPreset: (v) => set(KEYS.UPLOAD_PRESET, v),
    setTheme: (v) => set(KEYS.THEME, v),

    saveSession: (session) => set(KEYS.SESSION, JSON.stringify(session)),
    getSession: () => {
      try { return JSON.parse(get(KEYS.SESSION)); } catch { return null; }
    },
    clearSession: () => localStorage.removeItem(KEYS.SESSION),

    isConfigured: () => !!(get(KEYS.API_URL) && get(KEYS.CLOUD_NAME)),
  };
})();
