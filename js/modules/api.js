/* ===== API MODULE ===== */
const API = (() => {
  const request = async (action, method = 'GET', body = null) => {
    const url = Config.getApiUrl();
    if (!url) throw new Error('API URL chưa được cấu hình. Vào Cài đặt để thiết lập.');

    const options = { method, headers: {} };

    let fetchUrl = url;
    if (method === 'GET') {
      fetchUrl = `${url}?action=${action}`;
    } else {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify({ action, ...body });
    }

    const response = await fetch(fetchUrl, options);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data;
  };

  // ---- TIMELINE ----
  const getTimeline = () => request('getTimeline');

  const addTimeline = (item) => request('addTimeline', 'POST', { item });

  const updateTimeline = (item) => request('updateTimeline', 'POST', { item });

  const deleteTimeline = (id) => request('deleteTimeline', 'POST', { id });

  // ---- GYM ----
  const getGymLogs = () => request('getGymLogs');

  const addGymLog = (log) => request('addGymLog', 'POST', { log });

  const updateGymLog = (log) => request('updateGymLog', 'POST', { log });

  const deleteGymLog = (id) => request('deleteGymLog', 'POST', { id });

  // ---- WEIGHT ----
  const getWeights = () => request('getWeights');

  const addWeight = (entry) => request('addWeight', 'POST', { entry });

  const deleteWeight = (id) => request('deleteWeight', 'POST', { id });

  return {
    getTimeline,
    addTimeline,
    updateTimeline,
    deleteTimeline,
    getGymLogs,
    addGymLog,
    updateGymLog,
    deleteGymLog,
    getWeights,
    addWeight,
    deleteWeight,
  };
})();
