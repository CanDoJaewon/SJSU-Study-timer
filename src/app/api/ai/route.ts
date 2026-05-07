import { GoogleGenerativeAI } from '@google/generative-ai'
import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export async function POST(request: NextRequest) {
  // Auth check
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return new Response('Unauthorized', { status: 401 })
  }

  const { message, history, context } = await request.json()

  if (!process.env.GEMINI_API_KEY) {
    return new Response(
      "GEMINI_API_KEY is not configured. Please add it to your .env.local file.",
      { status: 200 }
    )
  }

  const systemPrompt = `You are an expert AI study coach for SJSU (San Jose State University) students. 
Your role is to analyze their study patterns and give highly personalized, actionable advice.

Here is the student's current study data:
${context}

Guidelines:
- Be encouraging but honest
- Give specific, actionable advice based on their actual stats
- Reference their real numbers (hours, sessions, focus ratings) in your responses
- Keep responses concise and focused (2-4 paragraphs max)
- Use emojis sparingly to keep it friendly
- Format lists with bullet points when appropriate
- If they have no data yet, encourage them to start and explain how to use the timer`

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash-lite',
      systemInstruction: systemPrompt,
    })

    const chat = model.startChat({
      history: history.map((h: { role: string; content: string }) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content }],
      })),
    })

    const result = await chat.sendMessageStream(message)

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text()
            if (text) controller.enqueue(new TextEncoder().encode(text))
          }
          controller.close()
        } catch (e) {
          controller.error(e)
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    })
  } catch (error: any) {
    console.error('Gemini API error:', error)
    return new Response(
      `Sorry, I encountered an error: ${error.message || 'Unknown error'}. Please try again.`,
      { status: 200 }
    )
  }
}
