// Vercel Serverless Function Proxy
export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { apiKey, prompt, model, execute } = req.body;
    const finalKey = apiKey || process.env.GEMINI_API_KEY; 
    const finalModel = model || 'google/gemini-2.0-flash-001';

    if (!finalKey) return res.status(400).json({ error: 'API Key missing' });

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${finalKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'https://zth-coder-premium.vercel.app',
                'X-Title': 'ZTH Coder Premium'
            },
            body: JSON.stringify({
                model: finalModel,
                messages: [{ role: 'user', content: prompt }]
            })
        });

        const data = await response.json();
        
        if (data.error) {
            return res.status(response.status).json({ error: data.error.message || 'API Error' });
        }

        const aiText = data.choices[0].message.content;
        let result = { prompt: aiText };
        
        if (execute) {
            const execResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${finalKey}`, 
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'https://zth-coder-premium.vercel.app',
                    'X-Title': 'ZTH Coder Premium'
                },
                body: JSON.stringify({
                    model: finalModel,
                    messages: [{ role: 'user', content: `Execute/fulfill this prompt: ${aiText}` }]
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
