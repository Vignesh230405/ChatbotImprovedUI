// import React from 'react';
// import { Share } from 'lucide-react';

// const WhatsAppShare = ({ message, phoneNumber }) => {
//   const handleShare = () => {
//     // Format phone number - remove any non-numeric characters
//     const formattedNumber = phoneNumber.replace(/\D/g, '');
    
//     // Create WhatsApp URL with encoded message
//     const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(message)}`;
    
//     // Open WhatsApp in new window
//     window.open(whatsappUrl, '_blank');
//   };

//   return (
//     <button
//       onClick={handleShare}
//       className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-green-500 hover:bg-green-600 text-white transition-colors"
//     >
//       <Share size={20} />
//       Share via WhatsApp
//     </button>
//   );
// };

// export default WhatsAppShare;


import React from 'react';
import { AiOutlineWhatsApp } from 'react-icons/ai';

const WhatsAppShare = ({ message, phoneNumber }) => {
  const handleShare = () => {
    // Format phone number - remove any non-numeric characters
    const formattedNumber = phoneNumber.replace(/\D/g, '');
    
    // Create WhatsApp URL with encoded message
    const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(message)}`;
    
    // Open WhatsApp in new window
    window.open(whatsappUrl, '_blank');

            // Wait for WhatsApp to open, then simulate 'Enter' key
            setTimeout(() => {
                sendEnterKeyInWhatsApp();
            }, 3000); // Adjust delay if needed
  };

  const sendEnterKeyInWhatsApp = () => {
    const script = `
        setTimeout(() => {
            let inputField = document.querySelector("[contenteditable='true']");
            if (inputField) {
                inputField.focus();
                document.execCommand("insertText", false, "\\n");
                setTimeout(() => {
                    let event = new KeyboardEvent("keydown", {
                        key: "Enter",
                        keyCode: 13,
                        code: "Enter",
                        which: 13,
                        bubbles: true
                    });
                    inputField.dispatchEvent(event);
                }, 500);
            }
        }, 1000);
    `;

    const scriptElement = document.createElement("script");
    scriptElement.textContent = script;
    document.body.appendChild(scriptElement);
    setTimeout(() => document.body.removeChild(scriptElement), 5000);
};


  return (
    <button
      onClick={handleShare}
      className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full text-black hover:bg-green-300 transition-colors"
    >
      <AiOutlineWhatsApp size={16} />
    </button>
  );
};

export default WhatsAppShare;
