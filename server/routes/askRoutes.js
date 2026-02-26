import express from 'express';

const router = express.Router();

const GROQ_MODEL = 'llama-3.3-70b-versatile';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Parse text-based mindmap into JSON tree (fallback)
function parseTextMindmap(text) {
    const lines = text.split('\n').filter(l => l.trim());
    const root = { label: 'Mind Map', children: [] };
    let currentBranch = null;

    for (const line of lines) {
        const trimmed = line.trim();
        // Skip header lines
        if (trimmed.startsWith('Here is') || trimmed.startsWith('Based on') || trimmed.startsWith('Mind map')) continue;

        // "* Branch" or "- Branch" at top level
        if (/^[\*\-]\s+/.test(trimmed)) {
            const label = trimmed.replace(/^[\*\-]\s+/, '').replace(/[:]+$/, '').trim();
            if (label) {
                currentBranch = { label, children: [] };
                root.children.push(currentBranch);
            }
        }
        // "  + Sub-topic" or "  - Sub-topic" indented
        else if (/^\+\s+/.test(trimmed) || (/^[\-]\s+/.test(trimmed) && currentBranch)) {
            const label = trimmed.replace(/^[\+\-]\s+/, '').trim();
            if (label && currentBranch) {
                currentBranch.children.push({ label });
            }
        }
    }

    // If we got at least 2 branches, use it; otherwise null
    if (root.children.length >= 2) {
        // Try to extract a better root label from the first line
        const firstLine = lines[0]?.trim();
        if (firstLine && !firstLine.startsWith('*') && !firstLine.startsWith('-') && !firstLine.startsWith('+')) {
            root.label = firstLine.replace(/^[\*\-\+\#]+\s*/, '').replace(/[:]+$/, '').trim() || 'Mind Map';
        }
        return root;
    }
    return null;
}

// POST /ask — answer a question from sources
router.post('/', async (req, res) => {
    const { sources, question, style } = req.body;

    if (!sources || !question) {
        return res.status(400).json({ error: 'Sources and question are required.' });
    }

    if (!GROQ_API_KEY) {
        console.error('GROQ_API_KEY is not set');
        return res.status(500).json({ error: 'Server configuration error: missing API key.' });
    }

    const isMindmap = style === 'mindmap';

    let messages;

    if (isMindmap) {
        // Use system + user message pair for strict JSON output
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
        let styleInstruction = '';
        if (style === 'explain') {
            styleInstruction = 'Provide a detailed, thorough explanation.';
        } else {
            styleInstruction = 'Provide a concise summary.';
        }

        messages = [
            {
                role: 'system',
                content: `You are a strict retrieval assistant that responds ONLY in valid JSON. Your response must be parseable by JSON.parse().

Output format:
{"answer":"your answer text here","source_references":[{"section":"Section or paragraph name/number","relevant_text":"exact short quote from source (max 15 words)"}],"confidence_percent":85}

Rules:
- "answer": Your response text using ONLY information from the provided SOURCES. ${styleInstruction}
- "source_references": Array of 1-4 objects, each citing where in the SOURCES you found the information. Use section headings, paragraph numbers, or key phrases to indicate location. Include a short exact quote from the source.
- "confidence_percent": Integer 0-100 indicating how confident you are the answer is correct based on the sources. 90-100 = directly stated, 70-89 = strongly implied, 50-69 = partially covered, below 50 = mostly inferred.
- If the answer cannot be found in sources, set answer to "NOT IN SOURCES", empty source_references, and confidence_percent to 0.
- Do NOT use outside knowledge. Do NOT add information not in the sources.
- Output ONLY the JSON object, nothing else.`
            },
            {
                role: 'user',
                content: `Answer this question using ONLY the provided sources.

Question: ${question}

SOURCES:
${sources}`
            }
        ];
    }

    console.log(`[ASK] Question: "${question}" | Style: ${style || 'summarize'} | Sources: ${sources.length} chars`);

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

        console.log(`[ASK] Answer: ${answer?.substring(0, 200)}...`);

        if (isMindmap) {
            let mindmap = null;

            // Try JSON parse first
            try {
                const cleaned = answer.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
                mindmap = JSON.parse(cleaned);
            } catch (parseErr) {
                console.error('[ASK] JSON parse failed, trying text fallback...');
                // Fallback: parse text-based mindmap format
                mindmap = parseTextMindmap(answer);
            }

            if (mindmap) {
                console.log(`[ASK] Mindmap generated with ${mindmap.children?.length || 0} branches`);
                res.json({ answer: `Mind map generated: "${mindmap.label}" with ${mindmap.children?.length || 0} branches.`, mindmap });
            } else {
                console.error('[ASK] Could not parse mindmap from response');
                res.json({ answer: answer || 'No response from model.' });
            }
        } else {
            // Parse structured JSON response
            try {
                const parsed = JSON.parse(answer);
                res.json({
                    answer: parsed.answer || answer,
                    source_references: parsed.source_references || [],
                    confidence_percent: typeof parsed.confidence_percent === 'number' ? parsed.confidence_percent : null
                });
            } catch (parseErr) {
                console.error('[ASK] Failed to parse structured response, returning raw');
                res.json({ answer: answer || 'No response from model.' });
            }
        }
    } catch (error) {
        console.error('[ASK] Error:', error.message);
        res.status(500).json({ error: 'Failed to get answer. Try again.' });
    }
});

export default router;
