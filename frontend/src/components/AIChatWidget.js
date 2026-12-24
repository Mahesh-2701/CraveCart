import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import api from "../config/api";
import { SPRING_SNAPPY } from "./MotionPrimitives";

const INITIAL_MESSAGE = {
  sender: "bot",
  text: "Hello! I am your CraveCart AI Concierge. Ask me about menus, vegetarian picks, discounts, or your live order delivery status.",
  suggestions: [
    "Where is my order?",
    "Show active coupons",
    "Find spicy biryani",
    "Top-rated restaurants",
  ],
};

const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isTyping, isOpen]);

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setIsTyping(false);
  };

  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isTyping) return;

    setMessages((prev) => [...prev, { sender: "user", text: query }]);
    setInputMessage("");
    setIsTyping(true);

    try {
      const response = await api.post("/api/chat", { message: query });
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: response.data.reply,
          suggestions: response.data.suggestions || [],
          data: response.data.data,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "I am having trouble connecting with our kitchen network. Please try again in a moment.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Launcher */}
      <motion.button
        type="button"
        className="btn btn-crave-primary shadow-lg position-fixed d-flex align-items-center justify-content-center crave-chat-launcher"
        style={{
          width: "58px",
          height: "58px",
          borderRadius: "50%",
          border: "2px solid #FFFFFF",
          boxShadow: "0 12px 28px rgba(255, 82, 0, 0.42)",
        }}
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.92 }}
        transition={SPRING_SNAPPY}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle Food Assistant"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.i
              key="close"
              initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.18 }}
              className="bi bi-x-lg fs-5"
            />
          ) : (
            <motion.i
              key="open"
              initial={{ rotate: 90, opacity: 0, scale: 0.7 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -90, opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.18 }}
              className="bi bi-chat-dots-fill fs-5"
            />
          )}
        </AnimatePresence>
      </motion.button>

      {/* Modern Frosted-Glass Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="ai-chat-modal"
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 18 }}
            transition={SPRING_SNAPPY}
            className="position-fixed overflow-hidden d-flex flex-column crave-chat-window"
            style={{
              borderRadius: "24px",
              backgroundColor: "rgba(255, 255, 255, 0.94)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
              border: "1px solid rgba(255, 82, 0, 0.18)",
              boxShadow: "0 24px 56px -12px rgba(15, 23, 42, 0.24)",
              transformOrigin: "bottom right",
            }}
          >
            {/* Header */}
            <div
              className="px-3 py-3 text-white d-flex justify-content-between align-items-center"
              style={{
                background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
                borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div className="d-flex align-items-center gap-2 min-w-0">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: "38px",
                    height: "38px",
                    background: "linear-gradient(135deg, #FF5200 0%, #FF8A00 100%)",
                    boxShadow: "0 4px 12px rgba(255, 82, 0, 0.4)",
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 3L13.85 8.15L19 10L13.85 11.85L12 17L10.15 11.85L5 10L10.15 8.15L12 3Z"
                      fill="#FFFFFF"
                    />
                    <path
                      d="M18.5 15L19.4 17.6L22 18.5L19.4 19.4L18.5 22L17.6 19.4L15 18.5L17.6 17.6L18.5 15Z"
                      fill="#FFE4D6"
                    />
                  </svg>
                </div>
                <div className="min-w-0">
                  <h6 className="mb-0 fw-bold font-heading text-white text-truncate">
                    CraveCart AI Concierge
                  </h6>
                  <small
                    className="d-flex align-items-center gap-1 text-light opacity-75"
                    style={{ fontSize: "11px" }}
                  >
                    <motion.span
                      animate={{ opacity: [1, 0.35, 1] }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                      className="d-inline-block rounded-circle bg-success"
                      style={{ width: "6px", height: "6px" }}
                    />
                    Live Orders &amp; Menu Intelligence
                  </small>
                </div>
              </div>
              <div className="d-flex align-items-center gap-1">
                <button
                  type="button"
                  className="btn btn-sm text-white-50 p-1 border-0"
                  onClick={handleReset}
                  title="New conversation"
                  aria-label="Reset conversation"
                >
                  <i className="bi bi-arrow-counterclockwise"></i>
                </button>
                <button
                  type="button"
                  className="btn btn-sm text-white-50 p-1 border-0"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Assistant"
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div
              className="flex-grow-1 p-3 overflow-y-auto"
              style={{ fontSize: "13.5px", backgroundColor: "#F8FAFC" }}
            >
              {messages.map((msg, index) => {
                const isUser = msg.sender === "user";
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    className={`d-flex mb-3 ${isUser ? "justify-content-end" : "justify-content-start"}`}
                  >
                    <div
                      className="p-3 shadow-xs"
                      style={{
                        maxWidth: "86%",
                        whiteSpace: "pre-wrap",
                        lineHeight: "1.48",
                        borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                        background: isUser
                          ? "linear-gradient(135deg, #FF5200 0%, #E04800 100%)"
                          : "#FFFFFF",
                        color: isUser ? "#FFFFFF" : "#0F172A",
                        border: isUser ? "none" : "1px solid rgba(15, 23, 42, 0.08)",
                      }}
                    >
                      {!isUser && (
                        <div className="d-flex align-items-center gap-1 text-primary fw-bold small mb-1">
                          <i className="bi bi-stars"></i> Crave Assistant
                        </div>
                      )}
                      {msg.text}

                      {/* Interactive Suggestion Chips */}
                      {msg.suggestions && msg.suggestions.length > 0 && (
                        <div className="mt-2 pt-2 border-top d-flex flex-wrap gap-1">
                          {msg.suggestions.map((sugg, i) => (
                            <motion.button
                              key={i}
                              type="button"
                              whileHover={{ scale: 1.04, y: -1 }}
                              whileTap={{ scale: 0.96 }}
                              className="btn btn-sm py-1 px-2 rounded-pill font-heading fw-medium"
                              style={{
                                fontSize: "11.5px",
                                backgroundColor: "#FFF5F0",
                                color: "#FF5200",
                                border: "1px solid rgba(255, 82, 0, 0.2)",
                              }}
                              onClick={() => handleSendMessage(sugg)}
                            >
                              {sugg}
                            </motion.button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="d-flex justify-content-start mb-2"
                >
                  <div
                    className="bg-white px-3 py-2 shadow-xs d-inline-flex align-items-center gap-2"
                    style={{
                      borderRadius: "16px 16px 16px 4px",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                    }}
                  >
                    <div className="d-flex align-items-center gap-1">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                          transition={{
                            duration: 0.75,
                            repeat: Infinity,
                            delay: dot * 0.14,
                            ease: "easeInOut",
                          }}
                          className="d-inline-block rounded-circle"
                          style={{ width: "6px", height: "6px", backgroundColor: "#FF5200" }}
                        />
                      ))}
                    </div>
                    <span className="text-muted small">Thinking...</span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-2 bg-white border-top d-flex gap-2 align-items-center"
              style={{ borderColor: "rgba(15, 23, 42, 0.08)" }}
            >
              <input
                type="text"
                className="form-control rounded-pill border-0 bg-light px-3 py-2 shadow-none"
                placeholder="Ask about foods, offers, status..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                style={{ fontSize: "13px" }}
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                className="btn btn-crave-primary rounded-circle d-flex align-items-center justify-content-center p-0"
                style={{ width: "38px", height: "38px", flexShrink: 0 }}
                disabled={!inputMessage.trim() || isTyping}
                aria-label="Send message"
              >
                <i className="bi bi-send-fill fs-6"></i>
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatWidget;
