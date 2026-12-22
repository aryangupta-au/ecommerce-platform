import { createApp } from './app.js';
import { config } from './config.js';

const server = createApp();
server.listen(config.port, () => {
  console.log(`ecommerce-platform API listening on http://localhost:${config.port}`);
  console.log('Payments are MOCK only in this build — no real money moves.');
});
