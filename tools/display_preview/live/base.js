// SPDX-License-Identifier: GPL-3.0-or-later
// Workers and WebAssembly sit beside the bundle, whichever page loaded it. Empty outside a browser,
// where the keymap checks import these modules.
export const scriptBase=typeof document==='undefined'?'':document.currentScript?.src||location.href;
