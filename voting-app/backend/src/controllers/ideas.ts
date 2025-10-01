import { FastifyRequest, FastifyReply } from 'fastify';
import { getIdeasFromDB, voteForIdeaInDB } from '../db';
import { VoteParams } from '../typing';

export const getIdeas = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const ideas = await getIdeasFromDB();
    reply.send(ideas);
  } catch (err) {
    reply.status(500).send({ error: 'Internal server error' });
  }
};

export const voteForIdea = async (request: FastifyRequest<{ Params: VoteParams }>, reply: FastifyReply) => {
  const ideaId = Number(request.params.ideaId);
  if (isNaN(ideaId)) {
    reply.status(400).send({ error: 'Invalid idea ID' });
    return;
  }

  const ip = (request.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || request.ip;

  try {
    const result = await voteForIdeaInDB(ideaId, ip);
    if (!result.success) {
      reply.status(409).send({ error: result.error });
      return;
    }
    reply.send({ success: true });
  } catch (err) {
    reply.status(500).send({ error: 'Internal server error' });
  }
};
