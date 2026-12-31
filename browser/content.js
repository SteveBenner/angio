"use strict";

(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const FIELDS = 'textarea, [contenteditable][role="textbox"]';
  const FOCUS_MS = 300;
  const SETTLE_MS = 100;
  const LINES_MAX = 200;

  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  const isArea = (field) => field instanceof HTMLTextAreaElement;

  function usable(field) {
    if (isArea(field) ? field.disabled || field.readOnly : !field.isContentEditable) return false;
    const box = field.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0 || box.bottom <= innerHeight / 2 || box.top >= innerHeight) return false;
    return field.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  }

  function findField() {
    let best = null;
    let width = 0;
    for (const field of document.querySelectorAll(FIELDS)) {
      if (!usable(field)) continue;
      const wide = field.getBoundingClientRect().width;
      if (wide >= width) {
        best = field;
        width = wide;
      }
    }
    return best;
  }

  function cursorToEnd(field) {
    field.focus();
    if (isArea(field)) {
      field.setSelectionRange(field.value.length, field.value.length);
      return;
    }
    const range = document.createRange();
    range.selectNodeContents(field);
    range.collapse(false);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  function keepCursor(field) {
    field.focus();
    if (isArea(field)) {
      field.setSelectionRange(field.selectionEnd, field.selectionEnd);
      return;
    }
    const selection = getSelection();
    if (selection.rangeCount && field.contains(selection.focusNode)) selection.collapseToEnd();
    else cursorToEnd(field);
  }

  const size = (field) => (isArea(field) ? field.value.length : field.innerText.length);

  async function grown(field, before) {
    const until = performance.now() + SETTLE_MS;
    for (;;) {
      await pause(20);
      if (size(field) !== before || performance.now() >= until) return field.isConnected && size(field) > before;
    }
  }

  async function focusJob(field) {
    cursorToEnd(field);
    const until = performance.now() + FOCUS_MS;
    for (;;) {
      await pause(20);
      if (!field.isConnected) return "no-field";
      if (document.hasFocus() && document.activeElement === field) return "focused";
      if (performance.now() >= until) return "behind";
    }
  }

  function paste(field, text) {
    const data = new DataTransfer();
    data.setData("text/plain", text);
    const init = { bubbles: true, cancelable: true, composed: true, clipboardData: data, dataType: "text/plain", data: text };
    const event = new ClipboardEvent("paste", init);
    field.dispatchEvent(event);
    return event.defaultPrevented;
  }

  function linesOver(text, most) {
    let at = -1;
    for (let count = 0; count < most; count += 1) {
      at = text.indexOf("\n", at + 1);
      if (at < 0) return false;
    }
    return true;
  }

  function place(area, text) {
    area.setRangeText(text, area.selectionStart, area.selectionEnd, "end");
    area.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "insertText", data: text }));
  }

  async function insertJob(field, text) {
    keepCursor(field);
    const before = size(field);
    if (paste(field, text)) return "inserted";
    if (await grown(field, before)) return "inserted";
    if (!field.isConnected || size(field) !== before) return "no-field";
    if (!linesOver(text, LINES_MAX)) document.execCommand("insertText", false, text);
    else if (isArea(field)) place(field, text);
    else return "no-field";
    return (await grown(field, before)) ? "inserted" : "no-field";
  }

  async function carry(order) {
    const field = findField();
    if (!field) return "no-field";
    if (order.say === "focus") return focusJob(field);
    return insertJob(field, String(order.text).replace(/\r\n?/g, "\n"));
  }

  api.runtime.onMessage.addListener((order, sender, reply) => {
    if (sender.id !== api.runtime.id || (order.say !== "focus" && order.say !== "insert")) return false;
    carry(order).then(
      (outcome) => reply({ outcome }),
      () => reply({ outcome: "no-field" }),
    );
    return true;
  });
})();
