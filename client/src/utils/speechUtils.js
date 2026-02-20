// src/utils/speechUtils.js
export const useSpeechToText = () => {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
  
    const startListening = (onResult, onError) => {
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        onResult(transcript);
      };
  
      recognition.onerror = (event) => {
        onError(event.error);
      };
  
      recognition.start();
    };
  
    const stopListening = () => {
      recognition.stop();
    };
  
    return { startListening, stopListening };
  };
  
  export const useTextToSpeech = () => {
    const speak = (text) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    };
  
    const stop = () => {
      window.speechSynthesis.cancel();
    };
  
    return { speak, stop };
  };