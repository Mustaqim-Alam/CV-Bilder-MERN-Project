import mongoose from "mongoose";
import { createApp } from "./app.js";
import { config } from "./config.js";
import { connectDb } from "./db.js";

try {
  await connectDb(config.mongoUri);
} catch (error) {
  console.error(`Couldn't connect to MongoDB: ${error.message}`);
  process.exit(1);
}

const server = createApp().listen(config.port, () => {
  console.log(`Inkfolio API listening on http://localhost:${config.port}`);
});

// Hosts stop the old process on every deploy; finish open requests first.
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    server.close(() => mongoose.disconnect().finally(() => process.exit(0)));
  });
}
