import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import IMhover from '../image_hover.png';
const ChatBubbleButton = ({ isOpen, setIsOpen, Msg }) => {
    const [showTransition, setShowTransition] = useState(false);
  const [hasShownTransition, setHasShownTransition] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const handleClick = () => {
    if (!isOpen) {
      // Only show transition if it hasn't been shown this session
      if (!hasShownTransition) {
        setShowTransition(true);
        setHasShownTransition(true);
        setTimeout(() => {
          setShowTransition(false);
          setIsOpen(true);
        }, 3000);
      } else {
        // If transition was already shown, just open the chat
        setIsOpen(true);
      }
    } else {
      setIsOpen(false);
    }
  };

  // Optional: Reset the transition state when component unmounts
  useEffect(() => {
    return () => {
      setHasShownTransition(false);
    };
  }, []);

  return (
    <>
      {/* Background iframe wrapper */}
      <div className="fixed inset-0" style={{ zIndex: -2 }}>
        <iframe
          src="https://indxo.ai/"
          title="Website Background"
          className="w-full h-full border-none"
          style={{ opacity: 0.6 }}
          onLoad={() => setIframeLoaded(true)}
          sandbox="allow-same-origin allow-scripts"
        />
      </div> 


      {/* Large Transition Image */}
      {showTransition && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <img
            src={IMhover}
            alt="Hover Image"
            className="w-2/3 h-auto max-h-screen bg-White-700 rounded-xl shadow-2xl p-4 mr-4 animate-[zoom_3s_ease-in-out]"
            style={{
              animation: showTransition ? 'zoom 5s ease-in-out' : 'none'
            }}
          />
        </div>
      )}

      <button
        className="fixed bottom-6 right-6 w-20 h-20 rounded-full bg-green-400 shadow-lg flex items-center justify-center text-white hover:animate-bounce"
        onClick={handleClick}
      >
        {/* Double circle chat bubble tail */}
        <div
          className="absolute -bottom-0 -left-2 w-6 h-6 bg-green-400 rounded-full"
        />
        <div
          className="absolute -bottom-1 -left-3.5 w-3 h-3 bg-green-400 rounded-full"
        />
        
        {isOpen ? 
          <X className="w-6 h-6" /> :
          <img src={Msg} alt="ChatBot Logo" className="chat-logo w-30 h-10" />
        }
      </button>

      {/* Add the keyframes for zoom animation */}
      <style jsx global>{`
        @keyframes zoom {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          25% {
            transform: scale(1.2);
            opacity: 1;
          }
          50% {
            transform: scale(1);
            opacity: 1;
          }
          75% {
            transform: scale(1.1);
            opacity: 1;
          }
          100% {
            transform: scale(0);
            opacity: 0;
          }
        }
      `}</style>
    </>
  );
};

export default ChatBubbleButton;