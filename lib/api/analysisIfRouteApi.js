import { apiFetch } from '../apiClient';
import { checkedIfApplicationResult, checkedIfList } from '../../components/selfStructure/ifRouteContract';

const routes = {
  scenario_set: '/analysis/if-route/scenario-sets',
  saved_intent: '/analysis/saved-route-intents',
};

async function request(kind, { id, body, method = 'GET', signal, expectedUserId, offset = 0, scenarioSetRef } = {}) {
  if (!routes[kind] || !expectedUserId) throw new Error('analysis_if_request_invalid');
  const listQuery = scenarioSetRef
    ? `?limit=1&offset=0&scenario_set_ref=${encodeURIComponent(scenarioSetRef)}`
    : `?limit=60&offset=${offset}`;
  const path = routes[kind] + (id ? `/${encodeURIComponent(id)}` : method === 'GET' ? listQuery : '');
  const response = await apiFetch(path, {
    method, signal, expectedUserId, timeoutMs: method === 'POST' ? 220000 : 15000,
    headers: { 'Cache-Control': 'no-store' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) {
    let message = 'analysis_if_request_failed';
    if (kind === 'scenario_set' && method === 'POST' && response.status === 422) {
      const problem = await response.json().catch(() => null);
      if (problem?.detail === 'analysis_if_generation_unavailable') {
        message = problem.detail;
      }
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  const result = await response.json();
  if (method === 'DELETE') {
    if (result?.deleted !== true || result.id !== id || Object.keys(result).length !== 2) {
      throw new Error('analysis_if_contract_invalid');
    }
    return result;
  }
  if (method === 'GET' && !id) return checkedIfList(result, kind);
  const checked = checkedIfApplicationResult(result, kind);
  if (id && checked.id !== id) throw new Error('analysis_if_contract_invalid');
  return checked;
}

export const analysisIfRouteApi = {
  create: (body, options) => request('scenario_set', { ...options, body, method: 'POST' }),
  save: (body, options) => request('saved_intent', { ...options, body, method: 'POST' }),
  list: (kind, options) => request(kind, options),
  async readSelectedScenario(intent, options) {
    const { source_scenario_set_ref: setRef, selected_scenario_ref: selection } = intent.projection;
    const { items } = await request('scenario_set', { ...options, scenarioSetRef: setRef });
    const parent = items.length === 1 && items[0].scenario_set_ref === setRef ? items[0] : null;
    const scenario = parent?.projection.scenarios.find(candidate => candidate.scenario_ref === selection);
    if (!scenario) throw new Error('analysis_if_selection_unavailable');
    return scenario;
  },
  get: (kind, id, options) => request(kind, { ...options, id }),
  delete: (kind, id, options) => request(kind, { ...options, id, method: 'DELETE' }),
};
