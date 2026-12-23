// Lets any page open the live chat (e.g. a "Chat with us" button) without prop drilling.
const EVENT = 'vi:open-chat';

export const openChat = (message = '') => window.dispatchEvent(new CustomEvent(EVENT, { detail: { message } }));

export const onOpenChat = (handler) => {
  const listener = (e) => handler(e.detail || {});
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
};
