// The chatbot listens for this, so any button can open it
export const openChatbot = () => window.dispatchEvent(new Event("open-chatbot"));
