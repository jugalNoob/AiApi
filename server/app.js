import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import crypto from "crypto";
import redisClient from './config/redis/redis.js'

import {runAgent  } from "./config_AI/MAIN_USE_AI_API/final_APi/final_api.js";
import {aiMonitor} from './config_AI/MAIN_USE_AI_API/monitoring/monitoring.js'
const app = express();

app.use(express.json());
app.use(cookieParser());



app.get("/ai", async (req, res) => {
  
  try {
    const question = req.query.question;

    let sessionId = req.cookies.sessionId;

    // Create session if not available
    if (!sessionId) {
      sessionId = crypto.randomUUID();

      res.cookie("sessionId", sessionId, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
      });
    }

    const redisKey = `question:${sessionId}:${question}`;

    // 1. Check Redis
    const cachedAnswer = await redisClient.get(redisKey);

    if (cachedAnswer) {
      console.log("✅ Redis cache hit");

      return res.send(JSON.parse(cachedAnswer));
    }

    console.log("❌ Redis cache miss");

    // 2. AI call
    const answer = await runAgent(question, sessionId);

    // 3. Save answer in Redis
    await redisClient.set(
     redisKey,
    JSON.stringify(answer),
    "EX",
  100
  );

    // 4. Send response
    return res.send(answer);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 


app.get("/aiMonitor", async (req, res) => {
  const data = await redisClient.lrange(
    "ai:monitoring",
    0,
    99
  );

  let len=await redisClient.llen("ai:monitoring")
  console.log(len)

  let jso=data.map(item => JSON.parse(item))

  res.json([len , jso]);
});


const port = 9000;

app.listen(port, () => {
  console.log(`Server running on ${port}`);
});