import OpenAI from "openai";

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
  console.error(
    "Set the GROQ_API_KEY environment variable before running this script.",
  );
  console.error("Example in Windows CMD: set GROQ_API_KEY=your_key_here");
  process.exit(1);
}

const client = new OpenAI({
  apiKey,
  baseURL: "https://api.groq.com/openai/v1",
});

const response = await client.responses.create({
  model: "openai/gpt-oss-20b",
  input: "Explain the importance of fast language models",
});

console.log(response.output_text);
