import { apiClient } from '../../../services/apiClient';
import type { CaseSummary, CrimeType, DifficultyLevel } from '@detective/shared';

export const caseApi = {
  list: () => apiClient.get<{ data: CaseSummary[] }>('/cases'),
  get: (caseId: string) => apiClient.get<{ data: CaseSummary }>(`/cases/${caseId}`),
  create: (crimeType: CrimeType, difficulty: DifficultyLevel) =>
    apiClient.post<{ data: CaseSummary }>('/cases', { crimeType, difficulty }),
  delete: (caseId: string) => apiClient.delete(`/cases/${caseId}`),
};
