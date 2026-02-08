// Vercel Serverless Function Proxy
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { apiKey, prompt, execute } = req.body;
    const finalKey = apiKey || process.env.GEMINI_API_KEY; // Using Sk-or key

    if (!finalKey) return res.status(400).json({ error: 'API Key missing' });

    try {
        // Simple mock for demo: In production, this would call OpenRouter twice for execute mode
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${finalKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'google/gemini-2.0-flash-001',
                messages: [{ role: 'user', content: prompt }]
            })
        });

        const data = await response.json();
        const aiText = data.choices[0].message.content;

        let result = { prompt: aiText };
        
        if (execute) {
            // Second call for execution
            const execResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${finalKey}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: 'google/gemini-2.0-flash-001',
                    messages: [{ role: 'user', content: `Please fulfill/execute this prompt: ${aiText}` }]
                })
            });
            const execData = await execResponse.json();
            result.execution = execData.choices[0].message.content;
        }

        return res.status(200).json(result);
    } catch (e) {
        return res.status(500).json({ error: e.message });
    }
}
