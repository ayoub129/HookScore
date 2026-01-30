/**
 * Content script MVP: listens for "getSelectedText" from popup.
 * Selected text is retrieved via background using scripting.executeScript
 * so this script mainly exists for future enhancements (e.g. inline "Analyze" button).
 */

const MESSAGE_GET_SELECTION = 'contentGetSelection';

chrome.runtime.onMessage.addListener(
  (
    message: { type: string },
    _sender: chrome.runtime.MessageSender,
    sendResponse: (r: string) => void
  ) => {
    if (message.type === MESSAGE_GET_SELECTION) {
      const selection = window.getSelection()?.toString()?.trim() ?? '';
      sendResponse(selection);
    }
    return true;
  }
);
