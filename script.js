// Tab Switching Logic
const tabLinks = document.querySelectorAll('.tab-link');
const tabContents = document.querySelectorAll('.tab-content');

tabLinks.forEach(link => {
    link.addEventListener('click', () => {
        const tab = link.dataset.tab;
        tabLinks.forEach(l => l.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        link.classList.add('active');
        document.getElementById(`tab-${tab}`).classList.add('active');
    });
});

// Settings Logic
const settingsModal = document.getElementById('settings-modal');
const openSettings = document.getElementById('open-settings');
const closeSettings = document.getElementById('close-settings');
const saveSettings = document.getElementById('save-settings');
const apiKeyInput = document.getElementById('api-key-input');

openSettings.onclick = () => settingsModal.classList.remove('hidden');
closeSettings.onclick = () => settingsModal.classList.add('hidden');

const savedKey = localStorage.getItem('openrouter_key');
if (savedKey) apiKeyInput.value = savedKey;

saveSettings.onclick = () => {
    localStorage.setItem('openrouter_key', apiKeyInput.value);
    settingsModal.classList.add('hidden');
    alert('Configuration saved! 🥧');
};

// API Call Logic
async function runAI(instruction, execute = false) {
    const loader = document.getElementById('loader');
    const resultArea = document.getElementById('result-area');
    const outputText = document.getElementById('output-text');
    const executionArea = document.getElementById('execution-area');
    const executionText = document.getElementById('execution-text');

    loader.classList.remove('hidden');
    resultArea.classList.add('hidden');
    executionArea.classList.add('hidden');

    const apiKey = localStorage.getItem('openrouter_key');

    try {
        const response = await fetch('/api/proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                apiKey: apiKey,
                prompt: instruction,
                execute: execute
            })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error);

        outputText.textContent = data.prompt;
        if (execute && data.execution) {
            executionArea.classList.remove('hidden');
            executionText.innerHTML = data.execution;
        }
        resultArea.classList.remove('hidden');
    } catch (e) {
        alert('Error: ' + e.message);
    } finally {
        loader.classList.add('hidden');
    }
}

// Button Handlers
document.getElementById('generate-btn').onclick = () => {
    const topic = document.getElementById('prompt-input').value;
    if (!topic) return alert('Please enter a topic');
    runAI(`Generate a professional AI prompt for: ${topic}`);
};

document.getElementById('execute-btn').onclick = () => {
    const topic = document.getElementById('prompt-input').value;
    if (!topic) return alert('Please enter a topic');
    runAI(`Generate a professional AI prompt for: ${topic}`, true);
};

document.getElementById('generate-coding-btn').onclick = () => {
    const lang = document.getElementById('coding-lang').value;
    const req = document.getElementById('coding-input').value;
    runAI(`Generate a coding prompt for ${lang} to solve: ${req}`);
};

document.getElementById('generate-image-btn').onclick = () => {
    const desc = document.getElementById('image-input').value;
    const style = document.getElementById('image-style').value;
    runAI(`Generate a detailed image prompt in ${style} style for: ${desc}`);
};

document.getElementById('analyze-btn').onclick = () => {
    const url = document.getElementById('analyze-input').value;
    runAI(`Analyze this image URL and generate a prompt that recreates it: ${url}`);
};

// Copy Logic
document.getElementById('copy-btn').onclick = () => {
    navigator.clipboard.writeText(document.getElementById('output-text').textContent);
    alert('Copied! ✨');
};
