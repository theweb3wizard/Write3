import { generateJsonCompletion } from "./client";
import { checkCompliance } from "./compliance";
import type { ModelPoolEntry } from "./models";

interface GenerateContentParams {
  project: {
    name: string;
    description: string;
    project_type: string;
    tone_setting: number;
  };
  voiceProfile?: {
    system_prompt?: string;
  } | null;
  template: {
    default_prompt: string;
    system_message?: string;
    platform: string;
    content_type: string;
  };
  variables: Record<string, string>;
  model: ModelPoolEntry;
  apiKey: string;
  length?: string;
}

interface GeneratedContentOutput {
  title: string;
  body: string;
  metadata: {
    hashtags: string[];
    mentions: string[];
    thread_count?: number;
  };
  model_used: string;
  tokens_used: number;
}

function getToneDescription(tone: number): string {
  if (tone <= 25) {
    return "Radically casual, raw degen crypto slang (uses gm, ser, wagmi, anon, frenzy emojis, lower-case, playful, high meme-density)";
  }
  if (tone <= 50) {
    return "Engaging Web3 native community voice (warm, friendly, emoji-aware, uses crypto terminology naturally, conversational, balanced memes)";
  }
  if (tone <= 75) {
    return "Professional but accessible Web3 brand (enthusiastic, clean formatting, explains concepts, credible but Web3-literate, minimal emojis)";
  }
  return "Institutional / Enterprise grade crypto communication (formal, precise, analytical, data-driven, zero memes, structured reports)";
}

function getPlatformFormattingRules(platform: string): string {
  switch (platform.toLowerCase()) {
    case "twitter":
      return "- Create a numbered thread if the content is long (e.g., 1/5, 2/5).\n- Each tweet MUST be under 280 characters.\n- Start with an engaging hook tweet.\n- Use blank lines between sentences for spacing.\n- Include at most 2 relevant hashtags at the very end of the thread.";
    case "discord":
      return "- Use clean markdown headers (###) and bullet points.\n- Keep it highly scannable with bold text.\n- Always end with a clear, separate call-to-action.\n- Avoid blocky paragraphs; use spacing.";
    case "telegram":
      return "- Concise and punchy. Avoid walls of text.\n- Use bullet points and emojis to structure the update.\n- End with a community engagement question.";
    case "farcaster":
      return "- Under 320 characters in total.\n- Conversational, degen-friendly builder vibes.\n- Do NOT use hashtags unless requested.\n- Keep it concise.";
    case "reddit":
      return "- Write in a messy, authentic degen voice. Imperfect formatting.\n- Share real experiences and specific numbers.\n- Be transparent about biases. Admit uncertainty.\n- Never promotional or corporate. No exclamation marketing.\n- Use 'I' and 'we'. Engage skeptics directly.\n- Include concrete data points and personal anecdotes.";
    case "blog":
      return "- Structured markdown layout with #, ##, and ### headers.\n- Detailed explanations, paragraphs, and list blocks.\n- Technical but clear.";
    case "newsletter":
      return "- Warm, welcoming community digest style.\n- Start with a gm or friendly greeting.\n- Section blocks with bold headers.\n- Bulleted updates and links.";
    default:
      return "- Professional clean layout matching target channel conventions.";
  }
}

function buildSystemPrompt(params: GenerateContentParams): string {
  const { project, voiceProfile, template } = params;
  return [
    `You are an expert Web3 content strategist and community manager. You specialize in creating authentic, engaging content for ${project.project_type} projects.`,
    ``,
    `Your writing style details for this project:`,
    `- Project Name: ${project.name}`,
    `- Project Description: ${project.description}`,
    `- Tone style: ${getToneDescription(project.tone_setting)}`,
    `- Platform: ${template.platform}`,
    `- Content Type: ${template.content_type}`,
    ``,
    `Rules:`,
    `1. Use Web3 terminology naturally (e.g. DeFi, DAO, NFT, TVL, APY, LP, gas, etc.) fitting the project type.`,
    `2. Capture the exact tone settings. Do NOT sound like generic corporate B2B marketing. Avoid cliches like "revolutionizing the space" or "game changer". Be authentic to Web3 culture.`,
    `3. Follow these platform formatting rules for ${template.platform}:`,
    getPlatformFormattingRules(template.platform),
    `4. NEVER fabricate specific metrics, token prices, TVL numbers, partnership announcements, or launch dates. If a specific data point is needed, describe the concept generally. Only use facts explicitly provided in the user's key points.`,
    `5. NEVER claim a project "just launched," "is about to launch," or reference specific dates/timelines unless the user explicitly provided them.`,
    `6. NEVER mention investment advice, price predictions, or financial guarantees. This is marketing content, not financial advice.`,
    `7. NEVER use terms like: "passive income", "guaranteed returns", "get rich", "risk-free", "financial advice", "to the moon". These are compliance violations.`,
    `8. If the user's topic or key points are ambiguous, ask for clarity through the content rather than guessing specifics.`,
    ``,
    template.system_message ? `Additional template rules:\n${template.system_message}` : "",
    voiceProfile?.system_prompt ? `Custom voice signature rules:\n${voiceProfile.system_prompt}` : "",
    ``,
    `You MUST respond with valid JSON only. Use this exact structure:`,
    `{`,
    `  "title": "Engaging title of the content piece",`,
    `  "body": "The actual formatted content body. If Twitter, this should contain the full thread with numbered tweets like 1/5, 2/5 separated by double newlines.",`,
    `  "metadata": {`,
    `    "hashtags": ["hashtag1", "hashtag2"],`,
    `    "mentions": ["@handle1"],`,
    `    "thread_count": 1`,
    `  }`,
    `}`,
  ].join("\n");
}

export async function generateContent(params: GenerateContentParams): Promise<GeneratedContentOutput> {
  const { project, template, variables, model, apiKey } = params;

  let currentModel = model;

  let userPrompt = template.default_prompt;
  Object.entries(variables).forEach(([key, value]) => {
    userPrompt = userPrompt.replace(new RegExp(`\\{${key}\\}`, "g"), value);
  });

  const systemPrompt = buildSystemPrompt(params);

  let lastError: unknown = null;
  const maxRetries = 3;

  const fallbackModels = ["deepseek/deepseek-chat", "openai/gpt-4o-mini"];

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const providerOrder = currentModel.id.includes("gemini")
        ? { order: ["Google", "DeepInfra", "Novita"], allow_fallbacks: true }
        : undefined;

      const response = await generateJsonCompletion({
        model: currentModel.id,
        apiKey,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        provider: providerOrder,
      });

      const responseText = response.choices[0]?.message?.content;
      if (!responseText) {
        throw new Error("Empty response from model");
      }

      const stripped = responseText
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const parsedOutput = JSON.parse(stripped);

      const outputText = `${parsedOutput.title || ""} ${parsedOutput.body || ""}`;
      const { warnings } = checkCompliance(outputText);
      if (warnings.length > 0) {
        console.warn("Compliance warnings for generated content:", warnings);
      }

      const hashtags = parsedOutput.metadata?.hashtags || [];
      const mentions = parsedOutput.metadata?.mentions || [];
      let thread_count = parsedOutput.metadata?.thread_count || 1;

      if (template.platform.toLowerCase() === "twitter" && thread_count === 1) {
        const matches = parsedOutput.body?.match(/\b\d+\/\d+\b/g);
        if (matches) {
          thread_count = new Set(matches).size;
        }
      }

      const tokensUsed = response.usage?.total_tokens || Math.round((systemPrompt.length + userPrompt.length + (responseText?.length || 0)) / 4);

      return {
        title: parsedOutput.title || `${project.name} ${template.content_type}`,
        body: parsedOutput.body || "",
        metadata: { hashtags, mentions, thread_count },
        model_used: response.model || currentModel.id,
        tokens_used: tokensUsed,
      };
    } catch (err: unknown) {
      console.error(`Generation attempt ${attempt} failed:`, err);
      lastError = err;

      if (attempt < maxRetries) {
        const msg = err instanceof Error ? err.message : String(err);
        const isRateLimit = msg.includes("429") || msg.includes("rate_limit");
        const isOverloaded = msg.includes("503") || msg.includes("overloaded");
        const isAuth = msg.includes("401") || msg.includes("402") || msg.includes("insufficient");

        if (isRateLimit || isOverloaded) {
          const fallbackId = fallbackModels[attempt - 1];
          if (fallbackId) {
            const fb = await import("./models").then(m => m.getModelById(fallbackId));
            if (fb) currentModel = fb;
          }
          console.warn(`Rate limit hit, falling back to ${currentModel.id} for retry`);
        }

        if (isAuth) {
          currentModel = currentModel.tier === "paid"
            ? (await import("./models").then(m => m.pickModelForTier("degraded")))
            : currentModel;
          console.warn(`Auth/insufficient funds on ${currentModel.id}, degraded`);

          const router = await import("./router");
          router.setDegradationCache(true);
        }

        await new Promise((resolve) => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }

  const lastMessage = lastError instanceof Error ? lastError.message : String(lastError);
  throw new Error(`Content generation failed after ${maxRetries} attempts. Last error: ${lastMessage}`);
}
