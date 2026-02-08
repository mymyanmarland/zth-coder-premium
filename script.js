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
const modelSelectDropdown = document.getElementById('model-select-dropdown');
const modelInput = document.getElementById('model-input');
const customModelWrapper = document.getElementById('custom-model-wrapper');

openSettings.onclick = () => settingsModal.classList.remove('hidden');
closeSettings.onclick = () => settingsModal.classList.add('hidden');

// Toggle custom model input
modelSelectDropdown.onchange = () => {
    if (modelSelectDropdown.value === 'custom') {
        customModelWrapper.classList.remove('hidden');
    } else {
        customModelWrapper.classList.add('hidden');
    }
};

// Load saved settings
const savedKey = localStorage.getItem('openrouter_key');
if (savedKey) apiKeyInput.value = savedKey;

const savedModel = localStorage.getItem('custom_model') || 'google/gemini-2.0-flash-001';
// Check if saved model is in dropdown
let inDropdown = false;
Array.from(modelSelectDropdown.options).forEach(opt => {
    if (opt.value === savedModel) {
        modelSelectDropdown.value = savedModel;
        inDropdown = true;
    }
});

if (!inDropdown && savedModel) {
    modelSelectDropdown.value = 'custom';
    customModelWrapper.classList.remove('hidden');
    modelInput.value = savedModel;
}

saveSettings.onclick = () => {
    let finalModel = modelSelectDropdown.value;
    if (finalModel === 'custom') {
        finalModel = modelInput.value;
    }
    localStorage.setItem('openrouter_key', apiKeyInput.value);
    localStorage.setItem('custom_model', finalModel);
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
    const customModel = localStorage.getItem('custom_model') || 'google/gemini-2.0-flash-001';

    try {
        const response = await fetch('/api/proxy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                apiKey: apiKey,
                prompt: instruction,
                model: customModel,
                execute: execute
            })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error);

        outputText.textContent = data.prompt;
        if (execute && data.execution) {
            executionArea.classList.remove('hidden');
            executionText.textContent = data.execution;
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
    const category = document.getElementById('category-select').value;
    const tone = document.getElementById('tone-select').value;
    if (!topic) return alert('Please enter a topic');
    runAI(`Act as a world-class prompt engineer. Create a high-performance AI prompt about: ${topic}. Category: ${category}, Tone: ${tone}. Output only the final engineered prompt.`);
};

document.getElementById('execute-btn').onclick = () => {
    const topic = document.getElementById('prompt-input').value;
    if (!topic) return alert('Please enter a topic');
    runAI(`Generate a professional AI prompt for: ${topic}`, true);
};

document.getElementById('generate-coding-btn').onclick = () => {
    const lang = document.getElementById('coding-lang').value;
    const type = document.getElementById('coding-type').value;
    const req = document.getElementById('coding-input').value;
    if (!req) return alert('Please enter requirements');
    runAI(`Create a professional coding prompt for ${lang} (${type}) to implement: ${req}. Focus on clean code and best practices.`);
};

document.getElementById('generate-image-btn').onclick = () => {
    const desc = document.getElementById('image-input').value;
    const style = document.getElementById('image-style').value;
    if (!desc) return alert('Please enter description');
    runAI(`Create a highly detailed, descriptive AI image prompt in ${style} style for: ${desc}. Focus on lighting, composition, and artistic details.`);
};

document.getElementById('analyze-btn').onclick = () => {
    const url = document.getElementById('analyze-input').value;
    if (!url) return alert('Please enter image URL');
    runAI(`Analyze this image URL and generate a prompt that would recreate this exact visual: ${url}`);
};

// Copy Logic
document.getElementById('copy-btn').onclick = () => {
    navigator.clipboard.writeText(document.getElementById('output-text').textContent);
    alert('Copied! ✨');
};
