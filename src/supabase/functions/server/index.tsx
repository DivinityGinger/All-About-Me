import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use("*", cors());
app.use("*", logger(console.log));

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

// Helper function to get authenticated user
async function getAuthUser(request: Request) {
  const accessToken = request.headers.get("Authorization")?.split(" ")[1];
  if (!accessToken) {
    return null;
  }
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return null;
  }
  return user;
}

// ===== AUTH ROUTES =====

app.post("/make-server-2d4d7e66/auth/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.error("Signup error:", error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.error("Signup exception:", error);
    return c.json({ error: "Failed to sign up" }, 500);
  }
});

app.post("/make-server-2d4d7e66/auth/signin", async (c) => {
  try {
    const { email, password } = await c.req.json();

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!
    );

    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Signin error:", error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ 
      user: data.user,
      session: data.session,
      access_token: data.session.access_token 
    });
  } catch (error) {
    console.error("Signin exception:", error);
    return c.json({ error: "Failed to sign in" }, 500);
  }
});

// ===== JOURNAL ENTRY ROUTES =====

app.post("/make-server-2d4d7e66/entries", async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const entry = await c.req.json();
    const entryKey = `entry:${user.id}:${entry.id}`;
    
    await kv.set(entryKey, entry);

    return c.json({ success: true, entry });
  } catch (error) {
    console.error("Create entry error:", error);
    return c.json({ error: "Failed to create entry" }, 500);
  }
});

app.get("/make-server-2d4d7e66/entries", async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const prefix = `entry:${user.id}:`;
    const entries = await kv.getByPrefix(prefix);

    return c.json({ entries: entries || [] });
  } catch (error) {
    console.error("Get entries error:", error);
    return c.json({ error: "Failed to get entries" }, 500);
  }
});

app.delete("/make-server-2d4d7e66/entries/:id", async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const entryId = c.req.param("id");
    const entryKey = `entry:${user.id}:${entryId}`;
    
    await kv.del(entryKey);

    return c.json({ success: true });
  } catch (error) {
    console.error("Delete entry error:", error);
    return c.json({ error: "Failed to delete entry" }, 500);
  }
});

// ===== AI ANALYSIS ROUTES =====

app.post("/make-server-2d4d7e66/analyze", async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { text, previousEntries } = await c.req.json();
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");

    if (!openaiApiKey) {
      console.error("OpenAI API key not configured");
      return c.json({ error: "AI service not configured" }, 500);
    }

    // Call OpenAI API for analysis
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${openaiApiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: `You are an emotional intelligence assistant. Analyze the user's journal entry and provide:
1. Primary mood (choose one: joyful, content, neutral, anxious, sad, angry, stressed, calm, excited, tired)
2. Stress level (1-10)
3. Key themes (3-5 words)
4. Emotional intensity (1-10)
5. A brief empathetic response (2-3 sentences)
6. One personalized suggestion or reflection question

Return your analysis as JSON with these keys: mood, stressLevel, themes (array), intensity, response, suggestion`
          },
          {
            role: "user",
            content: `Analyze this journal entry: "${text}"`
          }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("OpenAI API error:", errorData);
      return c.json({ error: "AI analysis failed" }, 500);
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;
    
    // Try to parse as JSON, or return raw response
    let analysis;
    try {
      analysis = JSON.parse(aiResponse);
    } catch {
      // If not JSON, create a basic structure
      analysis = {
        mood: "neutral",
        stressLevel: 5,
        themes: ["reflection"],
        intensity: 5,
        response: aiResponse,
        suggestion: "Take a moment to reflect on your feelings."
      };
    }

    return c.json({ analysis });
  } catch (error) {
    console.error("AI analysis exception:", error);
    return c.json({ error: "Failed to analyze entry" }, 500);
  }
});

app.post("/make-server-2d4d7e66/generate-prompt", async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { recentMoods, recentThemes } = await c.req.json();
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");

    if (!openaiApiKey) {
      return c.json({ error: "AI service not configured" }, 500);
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${openaiApiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: "You are a supportive emotional wellness coach. Generate a thoughtful journaling prompt or reflection question based on the user's recent emotional patterns."
          },
          {
            role: "user",
            content: `Based on these recent patterns - Moods: ${recentMoods.join(", ")}, Themes: ${recentThemes.join(", ")} - generate a personalized journaling prompt or reflection question (one sentence).`
          }
        ],
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      return c.json({ error: "Failed to generate prompt" }, 500);
    }

    const data = await response.json();
    const prompt = data.choices[0].message.content;

    return c.json({ prompt });
  } catch (error) {
    console.error("Generate prompt exception:", error);
    return c.json({ error: "Failed to generate prompt" }, 500);
  }
});

app.get("/make-server-2d4d7e66/patterns", async (c) => {
  try {
    const user = await getAuthUser(c.req.raw);
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const prefix = `entry:${user.id}:`;
    const entries = await kv.getByPrefix(prefix);

    if (!entries || entries.length === 0) {
      return c.json({ patterns: {} });
    }

    // Analyze patterns
    const moodCounts: Record<string, number> = {};
    const themeCounts: Record<string, number> = {};
    const stressLevels: number[] = [];
    const intensityLevels: number[] = [];

    entries.forEach((entry: any) => {
      if (entry.analysis) {
        // Count moods
        if (entry.analysis.mood) {
          moodCounts[entry.analysis.mood] = (moodCounts[entry.analysis.mood] || 0) + 1;
        }
        
        // Count themes
        if (entry.analysis.themes) {
          entry.analysis.themes.forEach((theme: string) => {
            themeCounts[theme] = (themeCounts[theme] || 0) + 1;
          });
        }
        
        // Collect stress levels
        if (entry.analysis.stressLevel) {
          stressLevels.push(entry.analysis.stressLevel);
        }
        
        // Collect intensity levels
        if (entry.analysis.intensity) {
          intensityLevels.push(entry.analysis.intensity);
        }
      }
    });

    const avgStress = stressLevels.length > 0 
      ? stressLevels.reduce((a, b) => a + b, 0) / stressLevels.length 
      : 0;
    
    const avgIntensity = intensityLevels.length > 0
      ? intensityLevels.reduce((a, b) => a + b, 0) / intensityLevels.length
      : 0;

    return c.json({
      patterns: {
        moodDistribution: moodCounts,
        topThemes: Object.entries(themeCounts)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 10)
          .map(([theme, count]) => ({ theme, count })),
        averageStress: avgStress,
        averageIntensity: avgIntensity,
        totalEntries: entries.length
      }
    });
  } catch (error) {
    console.error("Get patterns exception:", error);
    return c.json({ error: "Failed to analyze patterns" }, 500);
  }
});

app.get("/make-server-2d4d7e66/health", (c) => {
  return c.json({ status: "ok" });
});

Deno.serve(app.fetch);
