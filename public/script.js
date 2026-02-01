document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    const conversationHistory = [];

    /**
     * Parses a string with simple Markdown-like syntax into HTML.
     * @param {string} text The text to parse.
     * @returns {string} The parsed HTML string.
     */
    function parseMarkdown(text) {
        // Replace **bold** with <strong>
        let html = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Replace newlines with <br> for proper line breaks
        html = html.replace(/\n/g, '<br>');
        return html;
    }

    /**
     * Appends a message to the chat box UI.
     * @param {string} role The role for CSS styling ('user' or 'bot').
     * @param {string} text The message text.
     * @param {boolean} isHtml Indicates if the text should be treated as HTML.
     * @returns {HTMLElement} The created message element.
     */
    function addMessageToUI(role, text, isHtml = false) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', `${role}-message`);

        if (isHtml) {
            messageElement.innerHTML = text;
        } else {
            messageElement.textContent = text;
        }

        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userText = userInput.value.trim();
        if (!userText) {
            return;
        }

        conversationHistory.push({ role: 'user', text: userText });
        addMessageToUI('user', userText);
        userInput.value = '';

        const thinkingMessageElement = addMessageToUI('bot', 'Mengetik...');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ messages: conversationHistory }),
            });

            if (!response.ok) {
                throw new Error('Gagal mendapatkan respon dari server.');
            }

            const data = await response.json();

            if (data && data.result) {
                const botText = data.result;
                // Use the parser and set as HTML
                thinkingMessageElement.innerHTML = parseMarkdown(botText);
                conversationHistory.push({ role: 'model', text: botText });
            } else {
                thinkingMessageElement.textContent = 'Maaf, tidak ada respon diterima.';
            }
        } catch (error) {
            console.error('Error during chat:', error);
            thinkingMessageElement.textContent = 'Gagal mendapatkan respon dari server.';
        }
    });
});
