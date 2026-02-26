const GROQ_MODEL = 'llama-3.3-70b-versatile';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

function parseTextMindmap(text) {
    const lines = text.split('\n').filter(l => l.trim());
    const root = { label: 'Mind Map', children: [] };
    let currentBranch = null;

    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('Here is') || trimmed.startsWith('Based on') || trimmed.startsWith('Mind map')) continue;

        if (/^[\*\-]\s+/.test(trimmed)) {
            const label = trimmed.replace(/^[\*\-]\s+/, '').replace(/[:]+$/, '').trim();
            if (label) {
                currentBranch = { label, children: [] };
                root.children.push(currentBranch);
            }
        } else if (/^\+\s+/.test(trimmed) || (/^[\-]\s+/.test(trimmed) && currentBranch)) {
            const label = trimmed.replace(/^[\+\-]\s+/, '').trim();
            if (label && currentBranch) {
                currentBranch.children.push({ label });
            }
        }
    }

    if (root.children.length >= 2) {
        const firstLine = lines[0]?.trim();
        if (firstLine && !firstLine.startsWith('*') && !firstLine.startsWith('-') && !firstLine.startsWith('+')) {
            root.label = firstLine.replace(/^[\*\-\+\#]+\s*/, '').replace(/[:]+$/, '').trim() || 'Mind Map';
        }
        return root;
    }
    return null;
}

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

    const { sources, question, style } = body;
    if (!sources || !question) {
        return { statusCode: 400, body: JSON.stringify({ error: 'Sources and question are required.' }) };
    }

    const isMindmap = style === 'mindmap';
    let messages;

    if (isMindmap) {
        messages = [
            {
                role: 'system',
                content: `You are a JSON-only mind map generator. You MUST respond with ONLY valid JSON, no explanation, no markdown, no text before or after. Your response must be parseable by JSON.parse().

Output format:
{"label":"Central Topic","children":[{"label":"Branch 1","children":[{"label":"Sub 1.1"},{"label":"Sub 1.2"}]},{"label":"Branch 2","children":[{"label":"Sub 2.1"}]}]}

Rules:
- Central label = main topic from the question
- 3-6 branches for key concepts
- Each branch has 1-4 sub-topics
- All labels max 6 words
- Use ONLY info from the provided sources
- Output ONLY the JSON object, nothing else`
            },
            {
                role: 'user',
                content: `Create a mind map from these sources about: ${question}\n\nSOURCES:\n${sources}`
            }
        ];
    } else {
        let styleInstruction = style === 'explain'
            ? 'Provide a detailed, thorough explanation.'
            : 'Provide a concise summary.';

        messages = [
            {
                role: 'system',
                content: `You are a strict retrieval assistant that responds ONLY in valid JSON. Your response must be parseable by JSON.parse().

Output format:
{"answer":"your answer text here","source_references":[{"section":"Section or paragraph name/number","relevant_text":"exact short quote from source (max 15 words)"}],"confidence_percent":85}

Rules:
- "answer": Your response text using ONLY information from the provided SOURCES. ${styleInstruction}
- "source_references": Array of 1-4 objects, each citing where in the SOURCES you found the information.
- "confidence_percent": Integer 0-100 indicating confidence.
- If the answer cannot be found in sources, set answer to "NOT IN SOURCES", empty source_references, and confidence_percent to 0.
- Do NOT use outside knowledge.
- Output ONLY the JSON object, nothing else.`
            },
            {
                role: 'user',
                content: `Answer this question using ONLY the provided sources.\n\nQuestion: ${question}\n\nSOURCES:\n${sources}`
            }
        ];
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
                messages,
                temperature: 0,
                max_tokens: isMindmap ? 2000 : 1500,
                response_format: { type: 'json_object' }
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error(`Groq API error ${response.status}: ${errText}`);
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        const answer = data.choices?.[0]?.message?.content;

        let result;

        if (isMindmap) {
            let mindmap = null;
            try {
                const cleaned = answer.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
                mindmap = JSON.parse(cleaned);
            } catch {
                mindmap = parseTextMindmap(answer);
            }

            if (mindmap) {
                result = { answer: `Mind map generated: "${mindmap.label}" with ${mindmap.children?.length || 0} branches.`, mindmap };
            } else {
                result = { answer: answer || 'No response from model.' };
            }
        } else {
            try {
                const parsed = JSON.parse(answer);
                result = {
                    answer: parsed.answer || answer,
                    source_references: parsed.source_references || [],
                    confidence_percent: typeof parsed.confidence_percent === 'number' ? parsed.confidence_percent : null
                };
            } catch {
                result = { answer: answer || 'No response from model.' };
            }
        }

        return {
            statusCode: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify(result),
        };
    } catch (error) {
        console.error('[ASK] Error:', error.message);
        return {
            statusCode: 500,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ error: 'Failed to get answer. Try again.' }),
        };
    }
};
