import { Idea } from '../types';

const API_BASE = 'http://localhost:3001/api';

export const fetchIdeas = async (): Promise<Idea[]> => {
  const response = await fetch(`${API_BASE}/ideas`);
  if (!response.ok) {
    throw new Error('Failed to fetch ideas');
  }
  return response.json();
};

export const voteForIdea = async (ideaId: number): Promise<void> => {
  const response = await fetch(`${API_BASE}/ideas/vote/${ideaId}`, {
    method: 'POST',
  });
  if (response.status === 409) {
    throw new Error('Голос уже отдан или лимит превышен');
  }
  if (!response.ok) {
    throw new Error('Failed to vote');
  }
};
