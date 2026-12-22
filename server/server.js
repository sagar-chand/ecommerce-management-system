const app = require('./src/app');
const env = require('./src/config/env');
const { connectDatabase, disconnectDatabase } = require('./src/config/db');

let server;

const startServer = async () => {
  try {
    await connectDatabase(env.mongoUri);

    server = app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error.message);
    process.exit(1);
  }
};

const shutdown = (signal) => {
  console.log(`${signal} received. Shutting down gracefully.`);

  const finishShutdown = async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }

    await disconnectDatabase();
    process.exit(0);
  };

  finishShutdown().catch((error) => {
    console.error('Error during shutdown:', error.message);
    process.exit(1);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

startServer();