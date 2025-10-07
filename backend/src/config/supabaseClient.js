import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log("🔎 SUPABASE_URL:", supabaseUrl);
console.log("🔎 SUPABASE_KEY:", supabaseKey ? "✅ Key loaded" : "❌ Missing");

if (!supabaseUrl || !supabaseKey) {
  throw new Error("❌ Missing Supabase URL or Service Role Key in .env");
}

const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
