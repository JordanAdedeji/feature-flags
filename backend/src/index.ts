import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app';
import { InMemoryFlagRepository } from './repositories/flag.repository';

const PORT = process.env.PORT || 3001;

const flagRepository = new InMemoryFlagRepository();
const app = createApp(flagRepository);

app.listen(PORT, () => {
  console.log(`🚩 Feature Flags API running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
