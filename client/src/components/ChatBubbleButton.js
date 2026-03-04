import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';


const ChatBubbleButton = ({ isOpen, setIsOpen, Msg }) => {
    const [showTransition, setShowTransition] = useState(false);
    const [hasShownTransition, setHasShownTransition] = useState(false);

    const handleClick = () => {
        if (!isOpen) {
            if (!hasShownTransition) {
                setShowTransition(true);
                setHasShownTransition(true);
                setTimeout(() => {
                    setShowTransition(false);
                    setIsOpen(true);
                }, 3000);
            } else {
                setIsOpen(true);
            }
        } else {
            setIsOpen(false);
        }
    };

    useEffect(() => {
        return () => setHasShownTransition(false);
    }, []);

    return (
        <>
            <style>{`
                @keyframes bubbleZoom {
                    0%   { transform: scale(0); opacity: 0; }
                    25%  { transform: scale(1.15); opacity: 1; }
                    50%  { transform: scale(1); opacity: 1; }
                    75%  { transform: scale(1.08); opacity: 1; }
                    100% { transform: scale(0); opacity: 0; }
                }
                @keyframes fabGlow {
                    0%,100% { box-shadow: 0 4px 22px rgba(0,217,184,0.55), 0 0 0 0 rgba(0,217,184,0.3); }
                    50%     { box-shadow: 0 4px 22px rgba(0,217,184,0.55), 0 0 0 12px rgba(0,217,184,0); }
                }
                @keyframes fabIn {
                    from { transform: scale(0) rotate(-160deg); opacity: 0; }
                    to   { transform: scale(1) rotate(0deg); opacity: 1; }
                }

                /* FAB CLOSED — free floating */
                .inx-fab-closed {
                    position: fixed;
                    bottom: 24px;
                    right: 24px;
                    width: 64px; height: 64px;
                    border-radius: 50%;
                    border: none; cursor: pointer;
                    display: flex; align-items: center; justify-content: center;
                    z-index: 1001;
                    background: linear-gradient(135deg, #00c8a8 0%, #00d9b8 60%, #00b89c 100%);
                    animation: fabGlow 2.4s ease-in-out infinite, fabIn 0.45s cubic-bezier(0.34,1.56,0.64,1) forwards;
                    transition: transform 0.2s ease, background 0.2s ease;
                    overflow: visible;
                }
                .inx-fab-closed:hover { transform: scale(1.1) !important; background: linear-gradient(135deg, #00d9b8, #00ffe8) !important; }
                .inx-fab-closed:active { transform: scale(0.94) !important; }
                .inx-fab-closed::before {
                    content: '';
                    position: absolute; bottom: -2px; left: -7px;
                    width: 22px; height: 22px; border-radius: 50%;
                    background: linear-gradient(135deg, #00c8a8, #00d9b8);
                    pointer-events: none;
                }
                .inx-fab-closed::after {
                    content: '';
                    position: absolute; bottom: -7px; left: -14px;
                    width: 13px; height: 13px; border-radius: 50%;
                    background: linear-gradient(135deg, #00c8a8, #00d9b8);
                    pointer-events: none;
                }

                /* FAB OPEN — sits INSIDE the 80px right padding of bottom nav */
                .inx-fab-open {
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    width: 62px; height: 62px;
                    border-radius: 50%;
                    border: none; cursor: pointer;
                    display: flex; align-items: center; justify-content: center;
                    z-index: 1001;
                    background: linear-gradient(135deg, #00c8a8 0%, #00d9b8 60%, #00b89c 100%);
                    animation: fabGlow 2.4s ease-in-out infinite;
                    transition: transform 0.2s ease;
                    overflow: hidden;
                }
                .inx-fab-open:hover { transform: scale(1.06) !important; }
                .inx-fab-open:active { transform: scale(0.94) !important; }

                /* Tooltip */
                .inx-fab-tip {
                    position: fixed;
                    bottom: 100px; right: 24px;
                    background: #181818;
                    color: #00d9b8;
                    font-size: 12px; font-weight: 500;
                    font-family: 'DM Sans', sans-serif;
                    padding: 7px 16px;
                    border-radius: 22px;
                    border: 1px solid rgba(0,217,184,0.3);
                    white-space: nowrap;
                    pointer-events: none;
                    z-index: 1000;
                    box-shadow: 0 3px 14px rgba(0,0,0,0.35);
                }
                .inx-fab-tip::after {
                    content: '';
                    position: absolute;
                    bottom: -5px; right: 23px;
                    width: 10px; height: 10px;
                    background: #181818;
                    border-right: 1px solid rgba(0,217,184,0.3);
                    border-bottom: 1px solid rgba(0,217,184,0.3);
                    transform: rotate(45deg);
                }

                /* Transition overlay */
                .inx-transition-overlay {
                    position: fixed; inset: 0;
                    display: flex; align-items: center; justify-content: center;
                    z-index: 1050;
                    background: rgba(0,0,0,0.5);
                    backdrop-filter: blur(5px);
                }
                .inx-transition-img {
                    width: 58%; height: auto; max-height: 78vh;
                    border-radius: 18px;
                    box-shadow: 0 24px 70px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,217,184,0.25);
                    animation: bubbleZoom 3s ease-in-out forwards;
                }
            `}</style>

            {/* Background iframe */}
            <div className="fixed inset-0" style={{ zIndex: -2 }}>
                <iframe
                    src="https://indxo.ai/"
                    title="Website Background"
                    className="w-full h-full border-none"
                    style={{ opacity: 0.6 }}
                    sandbox="allow-same-origin allow-scripts"
                />
            </div>

           

            {/* Tooltip — only when closed */}
            {!isOpen && !showTransition && (
                <div className="inx-fab-tip">Chat with INDXO AI</div>
            )}

            {/* FAB button — position class switches on open/close */}
            <button
                className={isOpen ? 'inx-fab-open' : 'inx-fab-closed'}
                onClick={handleClick}
            >
                {isOpen
                    ? <X size={24} color="#fff" strokeWidth={2.5} />
                    : <img src={Msg} alt="Chat" style={{ width: 36, height: 'auto', position: 'relative', zIndex: 1 }} />
                }
            </button>
        </>
    );
};

export default ChatBubbleButton;