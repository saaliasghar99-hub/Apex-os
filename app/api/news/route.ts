import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.MARKETAUX_API_KEY;

  if (!apiKey) {
    console.error("MARKETAUX_API_KEY is missing");

    return NextResponse.json(
      {
        error: "MARKETAUX_API_KEY is missing",
      },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(
      `https://api.marketaux.com/v1/news/all?api_token=${apiKey}&language=en&filter_entities=true&limit=20`,
      {
        cache: "no-store",
      }
    );

   const data = (await res.json()) as {
  data?: Array<{
    uuid?: string;
    url?: string;
    title?: string;
    description?: string;
    source?: string;
    published_at?: string;
  }>;
};

    if (!res.ok) {
      console.error("Marketaux API Response:", data);

      return NextResponse.json(
        {
          error: "Marketaux API failed",
          status: res.status,
          details: data,
        },
        { status: res.status }
      );
    }

    const articles = (data.data || []).map(
  (article, index) => ({
        uuid: article.uuid || article.url || `news-${index}`,
        title: article.title || "Untitled News",
        description:
          article.description || "No description available.",
        source: article.source || "Unknown Source",
        published_at: article.published_at || null,
        url: article.url || "#",
        impact: "High",
      })
    );

    return NextResponse.json(articles);
  } catch (error) {
    console.error("Marketaux News Error:", error);

    return NextResponse.json(
      {
        error: "News server error",
        details:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      { status: 500 }
    );
  }
}