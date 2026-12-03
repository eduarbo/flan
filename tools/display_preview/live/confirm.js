// SPDX-License-Identifier: GPL-3.0-or-later
// A button that discards something asks once more in place: a second press within a few seconds
// does it. No system dialog, and the pointer is already where the answer goes.
export function armed(button,question){
  const disarm=()=>{clearTimeout(button.disarming);delete button.dataset.armed;button.textContent=button.dataset.label;};
  if(button.dataset.armed==='true'){disarm();return true;}
  button.dataset.armed='true';button.dataset.label=button.textContent;button.textContent=question;
  button.disarming=setTimeout(()=>{if(button.dataset.armed==='true')disarm();},4000);
  return false;
}
