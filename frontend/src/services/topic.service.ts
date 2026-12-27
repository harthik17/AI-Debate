/**
 * Topic Service (`GET /api/topics`)
 * Fetches curated debate topics from the backend, with optional filters.
 */
import api from '../api/axios'
import type { Topic } from '../types'

export const topicService = {
  getTopics: async (params?: { category?: string; difficulty?: string; search?: string }) => {
    const query = new URLSearchParams()
    if (params?.category) query.set('category', params.category)
    if (params?.difficulty) query.set('difficulty', params.difficulty)
    if (params?.search) query.set('search', params.search)
    const qs = query.toString()
    const res = await api.get<{ success: boolean; topics: Topic[]; total: number }>(
      `/topics${qs ? `?${qs}` : ''}`
    )
    return res.data
  },
}
