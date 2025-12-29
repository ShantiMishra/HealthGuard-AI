/**
 * Voice Assistant Module for HealthGuard AI Chatbot
 * Provides speech recognition and text-to-speech functionality
 */

class VoiceAssistant {
    constructor() {
        // Initialize properties
        this.isListening = false;
        this.isSpeaking = false;
        this.recognition = null;
        this.speechSynthesis = window.speechSynthesis;
        this.voiceFeedback = document.getElementById('voice-feedback');
        this.chatInput = document.getElementById('chat-input');
        this.chatMessages = document.getElementById('chat-messages');
        
        // Initialize buttons
        this.voiceInputBtn = document.getElementById('voice-input-btn');
        this.voiceOutputBtn = document.getElementById('voice-output-btn');
        this.stopVoiceBtn = document.getElementById('stop-voice-btn');
        
        // Initialize speech recognition if supported
        this.initSpeechRecognition();
        
        // Bind event listeners
        this.bindEvents();
    }
    
    /**
     * Initialize speech recognition if browser supports it
     */
    initSpeechRecognition() {
        // Check for browser support
        if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
            // Create speech recognition instance
            this.recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
            
            // Configure recognition
            this.recognition.continuous = false;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US'; // Default language
            
            // Set up recognition event handlers
            this.recognition.onstart = () => {
                this.isListening = true;
                this.voiceFeedback.style.display = 'flex';
                this.voiceInputBtn.classList.add('active');
                console.log('Voice recognition started');
            };
            
            this.recognition.onresult = (event) => {
                const transcript = Array.from(event.results)
                    .map(result => result[0])
                    .map(result => result.transcript)
                    .join('');
                
                // Update input field with transcript
                this.chatInput.value = transcript;
                
                // Animate voice wave based on speech volume
                this.animateVoiceWave(event);
            };
            
            this.recognition.onend = () => {
                this.isListening = false;
                this.voiceFeedback.style.display = 'none';
                this.voiceInputBtn.classList.remove('active');
                console.log('Voice recognition ended');
                
                // If we have a transcript, send the message
                if (this.chatInput.value.trim() !== '') {
                    document.getElementById('send-btn').click();
                }
            };
            
            this.recognition.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                this.isListening = false;
                this.voiceFeedback.style.display = 'none';
                this.voiceInputBtn.classList.remove('active');
                
                // Show error message to user
                this.showErrorMessage(event.error);
            };
        } else {
            // Hide voice buttons if not supported
            this.voiceInputBtn.style.display = 'none';
            this.voiceOutputBtn.style.display = 'none';
            console.warn('Speech recognition not supported in this browser');
        }
    }
    
    /**
     * Bind event listeners to buttons
     */
    bindEvents() {
        // Voice input button
        if (this.voiceInputBtn) {
            this.voiceInputBtn.addEventListener('click', () => {
                if (!this.isListening) {
                    this.startListening();
                } else {
                    this.stopListening();
                }
            });
        }
        
        // Voice output button
        if (this.voiceOutputBtn) {
            this.voiceOutputBtn.addEventListener('click', () => {
                // Read the last bot message
                const lastBotMessage = this.getLastBotMessage();
                if (lastBotMessage) {
                    this.speakText(lastBotMessage);
                }
            });
        }
        
        // Stop voice button
        if (this.stopVoiceBtn) {
            this.stopVoiceBtn.addEventListener('click', () => {
                this.stopListening();
            });
        }
    }
    
    /**
     * Start listening for voice input
     */
    startListening() {
        if (this.recognition) {
            try {
                this.recognition.start();
            } catch (error) {
                console.error('Error starting speech recognition:', error);
            }
        }
    }
    
    /**
     * Stop listening for voice input
     */
    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }
    
    /**
     * Speak text using text-to-speech
     * @param {string} text - The text to speak
     */
    speakText(text) {
        if (this.speechSynthesis) {
            // Cancel any ongoing speech
            if (this.isSpeaking) {
                this.speechSynthesis.cancel();
            }
            
            // Create utterance
            const utterance = new SpeechSynthesisUtterance(text);
            
            // Configure voice
            utterance.lang = 'en-US';
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            
            // Get available voices and select a good one if available
            const voices = this.speechSynthesis.getVoices();
            if (voices.length > 0) {
                // Try to find a female voice for the assistant
                const femaleVoice = voices.find(voice => 
                    voice.name.includes('female') || 
                    voice.name.includes('Samantha') || 
                    voice.name.includes('Google UK English Female'));
                
                if (femaleVoice) {
                    utterance.voice = femaleVoice;
                }
            }
            
            // Set event handlers
            utterance.onstart = () => {
                this.isSpeaking = true;
                this.voiceOutputBtn.classList.add('active');
            };
            
            utterance.onend = () => {
                this.isSpeaking = false;
                this.voiceOutputBtn.classList.remove('active');
            };
            
            utterance.onerror = (event) => {
                console.error('Speech synthesis error', event);
                this.isSpeaking = false;
                this.voiceOutputBtn.classList.remove('active');
            };
            
            // Speak the text
            this.speechSynthesis.speak(utterance);
        }
    }
    
    /**
     * Get the text of the last bot message
     * @returns {string} The text of the last bot message
     */
    getLastBotMessage() {
        const botMessages = document.querySelectorAll('.bot-message .message-content p');
        if (botMessages.length > 0) {
            return botMessages[botMessages.length - 1].textContent;
        }
        return null;
    }
    
    /**
     * Animate the voice wave based on speech volume
     * @param {SpeechRecognitionEvent} event - The speech recognition event
     */
    animateVoiceWave(event) {
        if (event.results[0].isFinal) return;
        
        // Get the confidence level as a proxy for volume
        const confidence = event.results[0][0].confidence;
        const waveBars = document.querySelectorAll('.voice-wave .wave-bar');
        
        // Animate each bar with a different height based on confidence
        waveBars.forEach((bar, index) => {
            const randomFactor = 0.7 + Math.random() * 0.6;
            const height = 10 + (confidence * 30 * randomFactor);
            bar.style.height = `${height}px`;
            
            // Add a slight delay for each bar for a wave effect
            setTimeout(() => {
                bar.style.height = '10px';
            }, 150 + (index * 50));
        });
    }
    
    /**
     * Show error message to user
     * @param {string} error - The error message
     */
    showErrorMessage(error) {
        let message = 'Sorry, there was an error with voice recognition.';
        
        switch (error) {
            case 'no-speech':
                message = 'No speech was detected. Please try again.';
                break;
            case 'audio-capture':
                message = 'No microphone was found. Ensure that a microphone is installed.';
                break;
            case 'not-allowed':
                message = 'Permission to use microphone was denied. Please allow microphone access.';
                break;
            case 'network':
                message = 'Network error occurred. Please check your internet connection.';
                break;
            case 'aborted':
                message = 'Voice recognition was aborted.';
                break;
        }
        
        // Add error message to chat
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message system-message';
        errorDiv.innerHTML = `
            <div class="message-content">
                <p>${message}</p>
            </div>
            <div class="message-time">Just now</div>
        `;
        
        this.chatMessages.appendChild(errorDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
}

// Initialize voice assistant when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const voiceAssistant = new VoiceAssistant();
    
    // Make voice assistant available globally
    window.voiceAssistant = voiceAssistant;
});