import readline from "readline";
import { getGoogleAuthURL, getTokens, getGoogleUser } from "./oauthGoogle.ts";

console.log("Go to this URL to login with Google:");
console.log(getGoogleAuthURL());

// Setup CLI prompt
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

rl.question("Paste the full redirect URL here: ", async (input) => {
  try {
    // Extract code from full URL
    const urlObj = new URL(input.trim());
    const code = urlObj.searchParams.get("code");

    if (!code) throw new Error("Code parameter not found in URL.");

    // Exchange code for tokens
    const tokens = await getTokens(code);

    // Fetch user profile
    const user = await getGoogleUser(tokens.access_token);

    console.log("✅ User info:", user);
  } catch (err) {
    console.error("❌ Error:", err.message);
  } finally {
    rl.close();
  }
});

