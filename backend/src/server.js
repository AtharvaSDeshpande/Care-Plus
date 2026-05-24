import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { runSeed } from './seed/seed.js';

const main = async () => {
  await connectDB();
  await runSeed();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[api] http://localhost:${env.port}`);
  });
};

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});
