import React, { useState, useEffect } from 'react';
import { fetchIdeas, voteForIdea } from './services/api';
import { Idea } from './types';

const App: React.FC = () => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadIdeas();
  }, []);

  const loadIdeas = async () => {
    try {
      const data = await fetchIdeas();
      setIdeas(data);
    } catch {
      setError('Error loading ideas');
    } finally {
      setLoading(false);
    }
  };

  const vote = async (ideaId: number) => {
    try {
      await voteForIdea(ideaId);
      loadIdeas();
    } catch (err) {
      if ((err as Error).message === 'Голос уже отдан или лимит превышен') {
        alert('Голос уже отдан или лимит превышен');
      } else {
        alert('Ошибка при голосовании');
      }
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Загрузка...</div>;
  if (error) return <div className="flex justify-center items-center h-screen text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Тестовое задание</h1>
      <div className="space-y-4">
        {ideas.map((idea) => (
          <div key={idea.id} className="border p-4 rounded">
            <h2 className="text-xl font-semibold">{idea.title}</h2>
            <p className="text-gray-700">{idea.description}</p>
            <p className="text-sm text-gray-500">Голосов: {idea.votes}</p>
            <button
              onClick={() => vote(idea.id)}
              className="mt-2 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Проголосовать
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
