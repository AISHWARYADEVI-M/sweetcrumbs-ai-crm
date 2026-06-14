require("dotenv").config();
const { generateAIResponse } = require("./services/aiService");

async function test() {
  const res = await generateAIResponse("Say hello in a fun way");
  console.log(res);
}

test();