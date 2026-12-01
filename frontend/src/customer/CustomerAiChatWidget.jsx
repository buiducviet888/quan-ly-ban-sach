import { useState, useEffect, useRef } from 'react';
import { tuVanSachAI } from '../api/aiApi';

const formatAiReply = (rawText) => {
    if (!rawText) return '';
    let text = String(rawText)
        .replaceAll('**', '')
        .replace(/^#{1,6}\s*/gm, '')
        .replace(/^\|[-:\s|]+\|$/gm, '')
        .replace(/^>\s*/gm, '');

    if (text.includes('|')) {
        text = text
            .split('\n')
            .map(line => {
                const trimmed = line.trim();
                if (!trimmed.startsWith('|')) return trimmed;

                const cols = trimmed
                    .split('|')
                    .map(c => c.trim())
                    .filter(Boolean);

                if (cols.length === 0) return '';
                if (/^(tên\s*sách|stt)/i.test(cols[0])) return '';

                if (cols.length >= 4) {
                    return `Tên sách: ${cols[0]}\nGiá áp dụng: ${cols[1]}\nTrạng thái: ${cols[2]}\nLý do gợi ý: ${cols.slice(3).join(' - ')}`;
                }
                if (cols.length === 3) {
                    return `Tên sách: ${cols[0]}\nGiá áp dụng: ${cols[1]}\nLý do gợi ý: ${cols[2]}`;
                }
                if (cols.length === 2) {
                    return `Tên sách: ${cols[0]}\nThông tin: ${cols[1]}`;
                }
                return `• ${cols[0]}`;
            })
            .filter(Boolean)
            .join('\n\n');
    }

    return text.replace(/\n{3,}/g, '\n\n').trim();
};

function CustomerAiChatWidget({ currentUserId, userDisplayName }) {
    const [chatOpen, setChatOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: 'ai', text: `Xin chào ${userDisplayName || 'Khách hàng'}! Tôi là AI Agent trợ lý tư vấn sách. Bạn đang tìm cuốn sách về chủ đề gì hoặc cần tôi gợi ý dựa trên lịch sử đọc sách không?` }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [sendingChat, setSendingChat] = useState(false);
    const [isListening, setIsListening] = useState(false);

    const recognitionRef = useRef(null);
    const latestTranscriptRef = useRef('');
    const autoSendOnEndRef = useRef(false);

    const submitChatText = async (rawText) => {
        const trimmed = (rawText || '').trim();
        if (!trimmed || sendingChat) return;

        setMessages(prev => [...prev, { sender: 'user', text: trimmed }]);
        setInputMessage('');
        latestTranscriptRef.current = '';
        setSendingChat(true);

        try {
            const res = await tuVanSachAI(currentUserId, trimmed);
            const data = res && typeof res.json === 'function'
                ? await res.json().catch(() => ({}))
                : (res?.data ?? res ?? {});

            const isSuccess = typeof res?.ok === 'boolean' ? res.ok : true;
            const reply = data.cauTraLoi || (isSuccess
                ? 'Xin lỗi, hiện tại tôi chưa thể phản hồi.'
                : `Lỗi từ máy chủ AI: ${data.message || 'Vui lòng thử lại.'}`);

            setMessages(prev => [...prev, { sender: 'ai', text: reply }]);
        } catch (err) {
            console.error('Lỗi gọi AI tư vấn sách:', err);
            setMessages(prev => [...prev, { sender: 'ai', text: 'Lỗi kết nối đến máy chủ tư vấn AI.' }]);
        } finally {
            setSendingChat(false);
        }
    };

    const stopVoiceInput = (shouldSend = false) => {
        autoSendOnEndRef.current = shouldSend;
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch {
                // bỏ qua
            }
            recognitionRef.current = null;
        }
        setIsListening(false);
    };

    const handleVoiceInput = () => {
        if (isListening) {
            stopVoiceInput(true);
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói. Vui lòng dùng Google Chrome hoặc Microsoft Edge.');
            return;
        }

        const baseText = inputMessage.trim();
        latestTranscriptRef.current = baseText;
        autoSendOnEndRef.current = true;

        const recognition = new SpeechRecognition();
        recognition.lang = 'vi-VN';
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => {
            let spoken = '';
            for (let i = 0; i < event.results.length; i++) {
                spoken += event.results[i][0].transcript;
            }
            const combined = baseText ? `${baseText} ${spoken.trim()}` : spoken.trim();
            latestTranscriptRef.current = combined;
            setInputMessage(combined);
        };
        recognition.onerror = (event) => {
            console.error('Lỗi nhận diện giọng nói:', event.error);
            autoSendOnEndRef.current = false;
            setIsListening(false);
            recognitionRef.current = null;
        };
        recognition.onend = () => {
            setIsListening(false);
            recognitionRef.current = null;
            if (autoSendOnEndRef.current) {
                autoSendOnEndRef.current = false;
                const finalQuestion = latestTranscriptRef.current.trim();
                if (finalQuestion) submitChatText(finalQuestion);
            }
        };

        recognitionRef.current = recognition;
        recognition.start();
    };

    useEffect(() => () => stopVoiceInput(false), []);

    const handleSendChat = async (e) => {
        e.preventDefault();
        if (isListening) {
            stopVoiceInput(true);
            return;
        }
        await submitChatText(inputMessage);
    };

    return (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 1150 }}>
            {chatOpen ? (
                <div style={{ width: '340px', maxWidth: '92vw', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.22)', border: '1px solid #cbd5e1', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ backgroundColor: '#1e3c72', color: 'white', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold', fontSize: '14px' }}>
                        <span>🤖 AI Agent Tư Vấn Sách</span>
                        <button type="button" onClick={() => { stopVoiceInput(false); setChatOpen(false); }} style={{ background: 'none', border: 'none', color: 'white', fontSize: '16px', cursor: 'pointer' }}>✕</button>
                    </div>

                    <div style={{ maxHeight: '280px', overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', backgroundColor: '#f8fafc' }}>
                        {messages.map((m, idx) => (
                            <div
                                key={idx}
                                style={{
                                    alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                                    backgroundColor: m.sender === 'user' ? '#1e3c72' : 'white',
                                    color: m.sender === 'user' ? 'white' : '#1e293b',
                                    border: m.sender === 'user' ? 'none' : '1px solid #e2e8f0',
                                    padding: '8px 12px',
                                    borderRadius: '10px',
                                    maxWidth: '85%',
                                    fontSize: '13px',
                                    lineHeight: '1.5',
                                    whiteSpace: 'pre-line'
                                }}
                            >
                                {m.sender === 'ai' ? formatAiReply(m.text) : m.text}
                            </div>
                        ))}
                        {sendingChat && (
                            <div style={{ alignSelf: 'flex-start', fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
                                AI đang tìm sách phù hợp...
                            </div>
                        )}
                    </div>

                    {isListening && (
                        <div style={{ padding: '5px 10px', backgroundColor: '#fef2f2', color: '#dc2626', fontSize: '12px', fontWeight: '600', borderTop: '1px solid #fecaca', textAlign: 'center' }}>
                            🎙️ Đang nghe giọng nói tiếng Việt... (Bấm ⏹ để dừng & tự gửi)
                        </div>
                    )}

                    <form onSubmit={handleSendChat} style={{ display: 'flex', borderTop: '1px solid #e2e8f0', padding: '8px', gap: '6px', backgroundColor: 'white' }}>
                        <input
                            type="text"
                            placeholder={isListening ? 'Đang nghe bạn nói...' : 'Hỏi gợi ý sách...'}
                            value={inputMessage}
                            onChange={e => setInputMessage(e.target.value)}
                            disabled={sendingChat}
                            style={{ flex: 1, minWidth: 0, padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                        />
                        <button
                            type="button"
                            onClick={handleVoiceInput}
                            disabled={sendingChat}
                            style={{ backgroundColor: isListening ? '#dc2626' : '#f1f5f9', color: isListening ? 'white' : '#1e3c72', border: '1px solid #cbd5e1', padding: '8px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}
                        >
                            {isListening ? '⏹' : '🎤'}
                        </button>
                        <button type="submit" disabled={sendingChat} style={{ backgroundColor: sendingChat ? '#94a3b8' : '#1e3c72', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>
                            Gửi
                        </button>
                    </form>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => setChatOpen(true)}
                    style={{ backgroundColor: '#1e3c72', color: 'white', border: 'none', padding: '12px 18px', borderRadius: '999px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', boxShadow: '0 6px 18px rgba(30,60,114,0.35)' }}
                >
                    🤖 Tư Vấn Sách
                </button>
            )}
        </div>
    );
}

export default CustomerAiChatWidget;