import { Pool } from 'pg';
import { Idea } from '../typing';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/votingdb',
});

export const getIdeasFromDB = async (): Promise<Idea[]> => {
  const client = await pool.connect();
  try {
    const res = await client.query(`
      SELECT ideas.id, ideas.title, ideas.description, COUNT(votes.id) AS votes
      FROM ideas
      LEFT JOIN votes ON ideas.id = votes.idea_id
      GROUP BY ideas.id
      ORDER BY votes DESC
    `);
    return res.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      votes: parseInt(row.votes, 10),
    }));
  } finally {
    client.release();
  }
};

export const voteForIdeaInDB = async (ideaId: number, ip: string): Promise<{ success: boolean; error?: string }> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const voteCountRes = await client.query(
      'SELECT COUNT(DISTINCT idea_id) AS count FROM votes WHERE ip = $1',
      [ip]
    );
    const voteCount = parseInt(voteCountRes.rows[0].count, 10);

    if (voteCount >= 10) {
      await client.query('ROLLBACK');
      return { success: false, error: 'Vote limit exceeded for this IP' };
    }

    const existingVoteRes = await client.query(
      'SELECT 1 FROM votes WHERE ip = $1 AND idea_id = $2',
      [ip, ideaId]
    );
    if (existingVoteRes.rowCount && existingVoteRes.rowCount > 0) {
      await client.query('ROLLBACK');
      return { success: false, error: 'Already voted for this idea from this IP' };
    }

    await client.query(
      'INSERT INTO votes (ip, idea_id) VALUES ($1, $2)',
      [ip, ideaId]
    );

    await client.query('COMMIT');
    return { success: true };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export default pool;
