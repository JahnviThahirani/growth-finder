import { NextRequest, NextResponse } from "next/server";

async function fetchPageContent(url: string) {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; GrowthFinder/1.0; +https://growthfinder.app)",
      },
      signal: AbortSignal.timeout(10000),
    });
    const html = await res.text();

    // Basic extraction — strip tags for text content
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : "";

    const metaDescMatch = html.match(
      /<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["']/i
    );
    const metaDesc = metaDescMatch ? metaDescMatch[1].trim() : "";

    // Strip scripts/styles, then tags
    let bodyText = html
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    // Limit to ~4000 chars for the prompt
    bodyText = bodyText.slice(0, 4000);

    return { title, metaDesc, bodyText, url, fetchError: false };
  } catch {
    return { title: "", metaDesc: "", bodyText: "", url, fetchError: true };
  }
}

function buildPrompt(
  page: any,
  competitor: any | null,
  industry: string,
  market: string,
  context: string,
  includeCompetitor: boolean
) {
  let prompt = `You are a senior strategy consultant. Analyze the following website/page and provide a comprehensive growth analysis.

**Target Page:**
URL: ${page.url}
Title: ${page.title}
Description: ${page.metaDesc}
Content: ${page.bodyText}
${page.fetchError ? "(Note: Could not fully fetch page content. Analyze based on the URL, any available info, and the industry/market context provided.)" : ""}

**Industry:** ${industry}
**Market:** ${market}
${context ? `**Additional Context:** ${context}` : ""}
`;

  if (includeCompetitor && competitor) {
    prompt += `
**Competitor Page:**
URL: ${competitor.url}
Title: ${competitor.title}
Description: ${competitor.metaDesc}
Content: ${competitor.bodyText}
${competitor.fetchError ? "(Note: Could not fully fetch competitor page. Use your knowledge of this competitor.)" : ""}
`;
  }

  prompt += `
Respond ONLY with a valid JSON object (no markdown, no backticks, no preamble) with this exact structure:

{
  "company_name": "extracted or inferred company name",
  "competitor_name": "extracted or inferred competitor name or null",
  "summary": "2-3 sentence executive summary",
  "growth_opportunities": [
    {
      "title": "opportunity name",
      "description": "2-3 sentence description",
      "impact": "High/Medium/Low",
      "effort": "High/Medium/Low",
      "timeline": "e.g. 3-6 months",
      "estimated_revenue_impact": "e.g. $50-100K/year"
    }
  ],
  ${
    includeCompetitor
      ? `"comparison": {
    "strengths_vs_competitor": ["list of 3-4 strengths"],
    "weaknesses_vs_competitor": ["list of 3-4 weaknesses"],
    "competitor_threats": ["list of 2-3 threats from competitor"],
    "differentiation_opportunities": ["list of 2-3 ways to differentiate"]
  },`
      : `"comparison": null,`
  }
  "ux_suggestions": [
    {
      "area": "e.g. Navigation, CTA, Content",
      "issue": "what's wrong or could be better",
      "recommendation": "specific actionable fix",
      "priority": "High/Medium/Low"
    }
  ],
  "seo_gaps": [
    {
      "category": "e.g. Technical SEO, Content, Keywords",
      "finding": "what was found",
      "recommendation": "how to fix it",
      "impact": "High/Medium/Low"
    }
  ],
  "pricing_analysis": {
    "current_positioning": "description of current pricing approach",
    "recommendations": [
      {
        "strategy": "strategy name",
        "description": "2-3 sentence explanation",
        "expected_impact": "revenue impact estimate"
      }
    ]
  }
}

Provide 5 growth opportunities, 4-5 UX suggestions, 3-4 SEO gaps, and 2-3 pricing recommendations. Be specific to the actual page content and business.`;

  return prompt;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const { url, competitorUrl, industry, market, context, showCompetitor } =
      body;

    // Fetch pages server-side
    const pageContent = await fetchPageContent(url);
    let competitorContent = null;
    if (showCompetitor && competitorUrl) {
      competitorContent = await fetchPageContent(competitorUrl);
    }

    const prompt = buildPrompt(
      pageContent,
      competitorContent,
      industry,
      market,
      context,
      showCompetitor && !!competitorUrl
    );

    const claudeRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!claudeRes.ok) {
      const errText = await claudeRes.text();
      console.error("Claude API error:", errText);
      return NextResponse.json(
        { error: "Claude API returned an error." },
        { status: 502 }
      );
    }

    const claudeData = await claudeRes.json();
    const text =
      claudeData.content?.map((c: any) => c.text || "").join("\n") || "";

    // Parse JSON from Claude's response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Could not parse analysis from AI response." },
        { status: 500 }
      );
    }

    const report = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ report });
  } catch (err: any) {
    console.error("Analysis error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
