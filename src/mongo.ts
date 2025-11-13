import { Db, MongoClient } from "mongodb";

let client: MongoClient;
let db: Db;

export const connectToMongoDB = async (): Promise<void> => {
  try {
    const urlMongo = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@${process.env.CLUSTER}.ci3mp5c.mongodb.net/?appName=${process.env.CLUSTER_NAME}`;
    client = new MongoClient(urlMongo);
    await client.connect();
    db = client.db("producto");
    console.log("Conectado a MongoDB");
  } catch (err) {
    console.error("Error al conectar a Mongo:", err);
    process.exit(1);
  }
};

export const getDB = (): Db => db;
