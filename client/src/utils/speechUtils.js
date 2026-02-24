// src/utils/speechUtils.js
import { useRef } from "react";

/* =========================
   SPEECH TO TEXT
========================= */
export const useSpeechToText = () => {
  const recognitionRef = useRef(null);

  const getRecognition = () => {
    if (recognitionRef.current) return recognitionRef.current;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.error("Speech Recognition not supported in this browser.");
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognitionRef.current = recognition;
    return recognition;
  };

  const startListening = (onResult, onError) => {
    const recognition = getRecognition();
    if (!recognition) {
      onError("Speech Recognition not supported");
      return;
    }

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event);
      onError(event.error);
    };

    recognition.onend = () => {
      // auto cleanup
    };

    try {
      recognition.start();
    } catch (err) {
      console.error("Start error:", err);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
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