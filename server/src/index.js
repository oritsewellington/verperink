import http from 'node:http';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { initChat } from './chat/socket.js';
import { Settings } from './models/Settings.js';
import { cloudinaryEnabled } from './services/upload.js';
import { emailEnabled, verifyEmail } from './services/email.js';

async function main() {
  await mongoose.connect(env.mongoUri);
  await Settings.get(); // make sure the settings document exists

  const app = createApp();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: env.clientUrls, credentials: true },
    maxHttpBufferSize: 1e5, // chat is text only
  });
  initChat(io);

  server.listen(env.port, () => {
    console.log(`API + live chat on http://localhost:${env.port}`);
    console.log(`  Email:   ${emailEnabled ? `SMTP (${env.smtp.host})` : 'console only (set SMTP_HOST, SMTP_USER, SMTP_PASS)'}`);
    console.log(`  Uploads: ${cloudinaryEnabled ? 'Cloudinary' : 'local folder (set CLOUDINARY_* for production)'}`);
  });

  verifyEmail(); // logs whether the SMTP login works, without blocking startup

  const shutdown = async () => {
    io.close();
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
