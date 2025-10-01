import { FastifyInstance } from 'fastify';
import { getIdeas, voteForIdea } from '../controllers/ideas';

export default async function ideasRoutes(fastify: FastifyInstance) {
  fastify.get('/api/ideas', getIdeas);
  fastify.post('/api/ideas/vote/:ideaId', voteForIdea);
}
