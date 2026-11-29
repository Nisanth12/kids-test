// Client-side Gemini Vision scanner using browser localStorage for the API key.
const STORAGE_KEY = 'kids_portal_gemini_key'
const FREE_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash']

export const getStoredApiKey = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export const setStoredApiKey = (key) => {
  try {
    const trimmed = String(key || '').trim()
    if (trimmed) {
      localStorage.setItem(STORAGE_KEY, trimmed)
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    /* ignore storage errors */
  }
}

const PROMPT = `You are helping a teacher turn a photo or scan of a school test into digital questions for young children (Grade 1).
Read every question in the image.
If one question has several numbered sub-items (for example a list of 10 word sets where the child must circle one word), create one separate question per sub-item.
For each question return:
- text: the question as the child should read it, including the instruction (for example "Circle the misspelled word: SCOLD, SHIPE, SLAP")
- type: "single" if exactly one option is correct, "multiple" if several options are correct, "text" if the child must write the answer
- options: the choices exactly as printed (empty array for "text")
- correct: zero-based indexes of the correct options (empty for "text")
- answers: accepted written answers for "text" questions
- confident: false if you are unsure about the question text or the correct answer
- needsPicture: true if the question cannot be understood without seeing the picture
If an answer is already marked in the image, use it. Do not invent questions. Return JSON only.`

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          text: { type: 'STRING' },
          type: { type: 'STRING', enum: ['single', 'multiple', 'text'] },
          options: { type: 'ARRAY', items: { type: 'STRING' } },
          correct: { type: 'ARRAY', items: { type: 'INTEGER' } },
          answers: { type: 'ARRAY', items: { type: 'STRING' } },
          confident: { type: 'BOOLEAN' },
          needsPicture: { type: 'BOOLEAN' },
        },
        required: ['text', 'type', 'options', 'correct', 'confident', 'needsPicture'],
      },
    },
  },
  required: ['questions'],
}

async function callGeminiModel(model, dataUrl, apiKey) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 25000)

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: PROMPT },
                {
                  inline_data: {
                    mime_type: 'image/jpeg',
                    data: dataUrl.split(',')[1],
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: SCHEMA,
            temperature: 0.1,
          },
        }),
      }
    )

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const msg = data?.error?.message || `AI request failed (${res.status})`
      const err = new Error(
        res.status === 429
          ? 'Free AI rate limit reached. Wait 30 seconds and try again.'
          : msg
      )
      err.status = res.status
      throw err
    }

    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || ''
    try {
      return JSON.parse(text)
    } catch {
      throw new Error('The AI reply could not be parsed. Please try again with a clearer image.')
    }
  } finally {
    clearTimeout(timeout)
  }
}

export async function extractQuestions({ dataUrl }) {
  const apiKey = getStoredApiKey()
  if (!apiKey) {
    throw new Error('Please paste your Gemini API key above before scanning.')
  }

  let lastErr = null
  for (const model of FREE_MODELS) {
    try {
      return await callGeminiModel(model, dataUrl, apiKey)
    } catch (err) {
      lastErr = err
      if (
        err.name === 'AbortError' ||
        err.status === 503 ||
        err.status === 429 ||
        err.status === 404
      ) {
        continue
      }
      throw err
    }
  }
  throw lastErr || new Error('Unable to scan image with Gemini AI.')
}