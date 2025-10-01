import Redis from "ioredis";
import dotenv from "dotenv";
dotenv.config();
const redisClient = new Redis({
  host: process.env.REDIS_HOST,
  port: Number(process.env.REDIS_PORT),
  //   username: process.env.REDIS_USERNAME,
  //   password: process.env.REDIS_PASSWORD,
});

redisClient.on("connect", () => {
  console.log(" Connected to Redis");
});

redisClient.on("error", (err) => {
  console.error("Redis connection error:", err);
});

export default redisClient;
