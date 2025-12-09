import { MongoClient } from 'mongodb';

import { loadEnv } from './env.js';

let mongoClient: MongoClient | null = null;

const createClient = async () => {
  const env = loadEnv();
  const client = new MongoClient(env.MONGODB_URI);
  await client.connect();
  return client;
};

export const getMongoClient = async (): Promise<MongoClient> => {
  if (mongoClient) {
    return mongoClient;
  }

  mongoClient = await createClient();
  return mongoClient;
};

export const getDatabase = async () => {
  const env = loadEnv();
  const client = await getMongoClient();
  return client.db(env.DATABASE_NAME);
};
