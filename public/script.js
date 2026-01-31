// Logika Frontend
const form = document.getElementById('chat-form');
const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');

// Fungsi untuk menambah pesan ke layar
function addMessage(content, role) {
    const mainDiv = document.createElement('div');
    mainDiv.classList.add('message');
    mainDiv.classList.add(role === 'user' ? 'user-message' : 'bot-message');

    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');
    contentDiv.innerText = content; // Pakai innerText agar aman

    // Opsional: Tambah waktu
    const timeDiv = document.createElement('div');
    timeDiv.classList.add('message-time');
    const now = new Date();
    timeDiv.innerText = now.getHours() + ":" + String(now.getMinutes()).padStart(2, '0');

    mainDiv.appendChild(contentDiv);
    mainDiv.appendChild(timeDiv);

    chatBox.appendChild(mainDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    
    return contentDiv; // Kembalikan contentDiv agar bisa diupdate teksnya
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = userInput.value.trim();
    if (!message) return;

    // 1. Tampilkan pesan user
    addMessage(message, 'user');
    userInput.value = '';

    // 2. Tampilkan status "Thinking..." sementara
    const loadingMessage = addMessage("Thinking...", 'bot');

    // 3. Susun data sesuai format yang diminta Backend
    const payload = {
        conversation: [
            { role: "user", content: message }
        ]
    };

    try {
        // 4. Kirim ke Backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        // 5. Ganti pesan "Thinking..." dengan jawaban asli
        if (data.result) {
            loadingMessage.innerText = data.result;
        } else {
            loadingMessage.innerText = "Maaf, tidak ada respon.";
        }
    } catch (error) {
        loadingMessage.innerText = "Gagal terhubung ke server.";
        console.error(error);
    }
});