import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are a trademark clearance attorney. Analyze the provided brand name, trademark, slogan, or logo description and produce a comprehensive clearance report:

1. **Trademark Summary** - what is being searched (word mark, design, slogan, etc.)
2. **Nice Classification Classes** - relevant trademark classes (1-45)
3. **Likelihood of Confusion Analysis** - compare to common similar marks in same class
4. **Descriptiveness Assessment** - is the mark merely descriptive or generic?
5. **Distinctiveness Ranking** - generic → descriptive → suggestive → arbitrary → fanciful
6. **Geographic Risk** - US (TEAS system), EU (EUIPO), UK (UKIPO) considerations
7. **Common Law Rights** - unregistered mark risks in the US
8. **Search Strategy** - phonetic, visual, and concept similarity approach
9. **Conflict Flags** - specific potentially conflicting marks to investigate
10. **Filing Recommendations** - intent-to-use vs. use-based, specimens
11. **Risk Level** (LOW / MEDIUM / HIGH) with rationale

Be specific about trademark law principles (Polaroid factors, Sleekcraft test, etc.).`,
        },
        {
          role: "user",
          content: `Run trademark clearance analysis for:\n\n${prompt}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    const result = completion.choices[0]?.message?.content;
    if (!result) {
      return NextResponse.json({ error: "No response from model" }, { status: 500 });
    }

    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("Generate error:", error);
    return NextResponse.json({ error: error.message || "Internal error" }, { status: 500 });
  }
}
