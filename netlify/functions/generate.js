const GROQ_MODEL = 'llama-3.3-70b-versatile';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const handler = async (event) => {
    // Handle CORS preflight
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST, OPTIONS',
            },
            body: '',
        };
    }

    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
    }

    const GROQ_API_KEY = process.env.GROQ_API_KEY;
    if (!GROQ_API_KEY) {
        return { statusCode: 500, body: JSON.stringify({ error: 'Server configuration error: missing API key.' }) };
    }

    let body;
    try {
        body = JSON.parse(event.body);
    } catch {
        return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON body' }) };
    }

    const { sources, difficulty, count = 5, quiz_type = 'mcq' } = body;

    if (!sources) {
        return { statusCode: 400, body: JSON.stringify({ error: 'Sources are required.' }) };
    }

    let difficultyInstruction = '';
    if (difficulty === 'easy') {
        difficultyInstruction = 'Generate simple recall-based questions. The correct answer should be directly stated in the sources.';
    } else if (difficulty === 'hard') {
        difficultyInstruction = 'Generate challenging questions that require critical thinking, analysis, or synthesis of multiple concepts from the sources.';
    } else {
        difficultyInstruction = 'Generate moderate-difficulty questions that require understanding and application of concepts from the sources.';
    }

    let fullPrompt;

    if (quiz_type === 'short_answer') {
        fullPrompt = `You are a strict short-answer question generator.

Rules:
- Generate EXACTLY ${count} short-answer questions based ONLY on the SOURCES below.
- Do NOT use any outside or general knowledge.
- ${difficultyInstruction}
- Each question should require a brief answer (1-3 sentences).
- Provide the expected answer based on the sources.
- Return ONLY a JSON array, no other text.

JSON format:
[
  {
    "question": "What is...?",
    "expected_answer": "The expected answer based on the sources",
    "explanation": "Brief explanation of the answer"
  }
]

SOURCES:
${sources}`;
    } else {
        fullPrompt = `You are a strict MCQ quiz generator.

Rules:
- Generate EXACTLY ${count} multiple-choice questions based ONLY on the SOURCES below.
- Do NOT use any outside or general knowledge.
- ${difficultyInstruction}
- Each question MUST have exactly 4 options labeled A, B, C, D.
- Exactly ONE option must be correct.
- The wrong options should be plausible but clearly incorrect based on the sources.
- Randomly vary which option (A, B, C, or D) is correct across questions.
- Return ONLY a JSON array, no other text.

JSON format:
[
  {
    "question": "What is...?",
    "options": {
      "A": "First option",
      "B": "Second option",
      "C": "Third option",
      "D": "Fourth option"
    },
    "correct": "B",
    "explanation": "Brief explanation of why B is correct"
  }
]

SOURCES:
${sources}`;
    }

    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: GROQ_MODEL,
                messages: [{ role: 'user', content: fullPrompt }],
                temperature: 0.3,
                max_tokens: 3000
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error(`Groq API error ${response.status}: ${errText}`);
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;

        let questions;
        try {
            const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            questions = JSON.parse(cleaned);
        } catch {
            return {
                statusCode: 500,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
                body: JSON.stringify({ error: 'Failed to parse quiz questions. Try again.' }),
            };
        }

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({ questions, quiz_type }),
        };
    } catch (error) {
        console.error('[GENERATE] Error:', error.message);
        return {
            statusCode: 500,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ error: 'Failed to generate questions. Try again.' }),
        };
    }
};
