import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const archivo = formData.get("archivo") as File;
    const texto = formData.get("texto") as string;
    const tipo = formData.get("tipo") as string;

    let contenido = "";

    if (archivo) {
      const bytes = await archivo.arrayBuffer();
      const base64 = Buffer.from(bytes).toString("base64");
      const mediaType = archivo.type;

      if (mediaType === "application/pdf") {
        const message = await client.messages.create({
          model: "claude-opus-4-5",
          max_tokens: 4096,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "document",
                  source: { type: "base64", media_type: "application/pdf", data: base64 },
                },
                {
                  type: "text",
                  text: `Analiza este contrato de tipo "${tipo}" y responde SOLO en este formato JSON exacto sin markdown:
{
  "resumen": "resumen simple en 5 puntos de qué estás firmando",
  "peligrosas": "cláusulas peligrosas o abusivas que debes conocer",
  "negociar": "qué deberías intentar negociar antes de firmar",
  "preguntas": "preguntas importantes que deberías hacer",
  "veredicto": "veredicto final sobre si es un contrato justo o no"
}`,
                },
              ],
            },
          ],
        });
        contenido = message.content[0].type === "text" ? message.content[0].text : "";
      } else {
        const message = await client.messages.create({
          model: "claude-opus-4-5",
          max_tokens: 4096,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: { type: "base64", media_type: mediaType as "image/jpeg" | "image/png" | "image/webp", data: base64 },
                },
                {
                  type: "text",
                  text: `Analiza este contrato de tipo "${tipo}" y responde SOLO en este formato JSON exacto sin markdown:
{
  "resumen": "resumen simple en 5 puntos de qué estás firmando",
  "peligrosas": "cláusulas peligrosas o abusivas que debes conocer",
  "negociar": "qué deberías intentar negociar antes de firmar",
  "preguntas": "preguntas importantes que deberías hacer",
  "veredicto": "veredicto final sobre si es un contrato justo o no"
}`,
                },
              ],
            },
          ],
        });
        contenido = message.content[0].type === "text" ? message.content[0].text : "";
      }
    } else {
      const message = await client.messages.create({
        model: "claude-opus-4-5",
        max_tokens: 4096,
        messages: [
          {
            role: "user",
            content: `Analiza este contrato de tipo "${tipo}":\n\n${texto}\n\nResponde SOLO en este formato JSON exacto sin markdown:
{
  "resumen": "resumen simple en 5 puntos de qué estás firmando",
  "peligrosas": "cláusulas peligrosas o abusivas que debes conocer",
  "negociar": "qué deberías intentar negociar antes de firmar",
  "preguntas": "preguntas importantes que deberías hacer",
  "veredicto": "veredicto final sobre si es un contrato justo o no"
}`,
          },
        ],
      });
      contenido = message.content[0].type === "text" ? message.content[0].text : "";
    }

    const clean = contenido.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    return NextResponse.json(parsed);

  } catch (error: any) {
    console.error("Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}