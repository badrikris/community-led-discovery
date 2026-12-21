import { createApp } from "./app.js";

const port = Number(process.env.PORT) || 8787;
const app = createApp();
app.listen(port, () => {
  console.log(`Product Safari listening on http://localhost:${port}`);
  if (!process.env.ORGANISER_PASSWORD) console.log("  ORGANISER_PASSWORD is not set: the organiser dashboard is disabled.");
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) console.log("  No Anthropic credentials: T37 uses the rule-based fallback.");
});
