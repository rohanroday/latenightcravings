// Shared behaviour of the cart drawer and the number pop-up: a tap outside or on the X closes them.
export function setUpDialog(dialog) {
  let pressedOutside = false;
  dialog.addEventListener("pointerdown", event => { pressedOutside = event.target === dialog; });
  dialog.addEventListener("click", event => {
    if ((event.target === dialog && pressedOutside) || event.target.closest("[data-close-dialog]")) dialog.close();
  });
}
