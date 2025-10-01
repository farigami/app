import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/votingdb',
});

const ideas = [
  { title: 'Улучшить UX', description: 'Сделать интерфейс более удобным и интуитивным' },
  { title: 'Добавить мобильное приложение', description: 'Разработать приложение для iOS и Android' },
  { title: 'Интеграция с соцсетями', description: 'Позволить делиться идеями в соцсетях' },
  { title: 'Поддержка нескольких языков', description: 'Добавить многоязычность' },
  { title: 'Улучшить производительность', description: 'Оптимизировать загрузку и скорость работы' },
  { title: 'Добавить аналитику', description: 'Внедрить инструменты для отслеживания использования' },
  { title: 'Улучшить безопасность', description: 'Добавить двухфакторную аутентификацию' },
  { title: 'Создать API для интеграций', description: 'Разработать публичное API' },
  { title: 'Добавить чат-поддержку', description: 'Внедрить онлайн-чат для пользователей' },
  { title: 'Улучшить дизайн', description: 'Обновить визуальный стиль' },
];

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS ideas (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS votes (
        id SERIAL PRIMARY KEY,
        ip TEXT NOT NULL,
        idea_id INTEGER REFERENCES ideas(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    for (const idea of ideas) {
      await client.query(
        'INSERT INTO ideas (title, description) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [idea.title, idea.description]
      );
    }

    console.log('Database seeded successfully');
  } finally {
    client.release();
    await pool.end();
  }
};

seed().catch(console.error);
