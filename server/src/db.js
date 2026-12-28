import mongoose from "mongoose";

export async function connectDb(uri) {
  await mongoose.connect(uri);
  // Build the unique indexes before the first request, so two sign-ups with one email can't both succeed.
  await Promise.all(Object.values(mongoose.models).map((model) => model.createIndexes()));
}
