#!/usr/bin/env python3
"""Every message the local service can show on the configurator has its English there.

firmware_jobs.py, serve.py and flash_device.py answer in Spanish. The page says their messages in English
through two tables: serviceMessages in live/install.js, by exact text, and serviceStages in live/firmware.js,
by build stage code (STAGES). This fails when a Spanish message of the service has no entry.
"""
# SPDX-License-Identifier: GPL-3.0-or-later
import ast
import json
from pathlib import Path
import re
import sys

HERE = Path(__file__).resolve().parent
SERVICE = [HERE / name for name in ('firmware_jobs.py', 'serve.py', 'flash_device.py')]
MESSAGES = (HERE / 'live/install.js', 'serviceMessages')
STAGE_TABLE = (HERE / 'live/firmware.js', 'serviceStages')
# Spanish by its letters, or a phrase with one of its small words; the service's English (debug errors, HTTP
# texts, headers) has neither. main() first checks that this finds every message already known to be Spanish.
SPANISH_LETTERS = re.compile(r'[áéíóúüñÁÉÍÓÚÜÑ¿¡]')
SPANISH_WORDS = {'el', 'la', 'lo', 'los', 'las', 'le', 'les', 'del', 'al', 'un', 'una', 'unos', 'unas', 'de', 'en',
                 'se', 'que', 'y', 'para', 'por', 'con', 'sin', 'su', 'sus', 'es', 'ya', 'muy',
                 'este', 'esta', 'ese', 'esa', 'otra', 'otro', 'solo', 'hay', 'falta', 'nuevo', 'puedes', 'vuelve',
                 'volver', 'espera', 'conecta', 'abre', 'selecciona', 'comprueba', 'genera', 'detecta', 'instala'}


def spanish(text):
    if SPANISH_LETTERS.search(text):
        return True
    words = re.findall(r"[^\W\d_]+(?:[-'][^\W\d_]+)*", text.lower())
    return ' ' in text.strip() and any(w in SPANISH_WORDS for w in words)


def js_table(path, name):
    """The entries of `const name={...};` in a source file: key → value, as plain strings."""
    source = path.read_text(encoding='utf8')
    start = re.search(r'const\s+' + name + r'\s*=\s*\{', source)
    if not start:
        sys.exit(f'FAIL: {path.relative_to(HERE)} has no table {name}')
    end = source.index('}', start.end())
    body = source[start.end():end]
    literal = r"'((?:[^'\\]|\\.)*)'"
    def text(raw):
        return json.loads('"' + raw.replace('\\\'', '\'').replace('"', '\\"') + '"')
    table = {}
    for match in re.finditer(r'(?:' + literal + r'|([A-Za-z_$][\w$]*))\s*:\s*' + literal, body):
        key = text(match.group(1)) if match.group(1) is not None else match.group(2)
        table[key] = text(match.group(3))
    if not table:
        sys.exit(f'FAIL: {path.relative_to(HERE)} table {name} is empty')
    return table


def docstrings(tree):
    found = set()
    for node in ast.walk(tree):
        if isinstance(node, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)) and node.body:
            first = node.body[0]
            if isinstance(first, ast.Expr) and isinstance(first.value, ast.Constant) and isinstance(first.value.value, str):
                found.add(id(first.value))
    return found


def service_texts(path):
    """(stage codes, [(line, message)]) for one service file: its Spanish string literals, and the "error" of
    the JSON bodies it writes as bytes. STAGES' Spanish is left out: the page translates it by code."""
    tree = ast.parse(path.read_text(encoding='utf8'), str(path))
    skip, stages, found = docstrings(tree), {}, []
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == 'STAGES' for t in node.targets):
            stages = {k.value: v.value for k, v in zip(node.value.keys, node.value.values)}
            skip.update(id(v) for v in node.value.values)
    for node in ast.walk(tree):
        if not isinstance(node, ast.Constant) or id(node) in skip:
            continue
        if isinstance(node.value, bytes):
            text = node.value.decode('utf8', 'replace')
            try:
                body = json.loads(text)
                text = body.get('error', text) if isinstance(body, dict) else text
            except ValueError:
                pass
        elif isinstance(node.value, str):
            text = node.value
        else:
            continue
        if spanish(text):
            found.append((node.lineno, text))
    return stages, found


def main():
    messages, stage_table = js_table(*MESSAGES), js_table(*STAGE_TABLE)
    missing, used, total, codes = [], set(), 0, {}
    unseen = [text for text in messages if not spanish(text)]
    if unseen:
        print('FAIL: this check would not see these Spanish messages; add one of their words to SPANISH_WORDS:')
        print('\n'.join('  ' + text for text in unseen))
        return 1
    for path in SERVICE:
        stages, found = service_texts(path)
        codes.update(stages)
        for line, text in found:
            total += 1
            if text in messages:
                used.add(text)
            else:
                missing.append(f'{path.name}:{line}: {text}')
    missing += [f'firmware_jobs.py STAGES[{code!r}]: {text} (no stage code in serviceStages)'
                for code, text in codes.items() if code not in stage_table]
    if not codes:
        missing.append('firmware_jobs.py: STAGES not found')
    for text in sorted(set(messages) - used):
        print(f'WARN: {MESSAGES[0].name} serviceMessages has an entry no service message uses: {text}')
    for code in sorted(set(stage_table) - set(codes)):
        print(f'WARN: {STAGE_TABLE[0].name} serviceStages has a stage the service does not report: {code}')
    if missing:
        print('FAIL: service messages without English on the configurator:')
        print('\n'.join('  ' + line for line in missing))
        return 1
    print(f'PASS: {total} Spanish service messages have their English in {MESSAGES[0].name}, '
          f'and {len(codes)} build stages theirs in {STAGE_TABLE[0].name}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
