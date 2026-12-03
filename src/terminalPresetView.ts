import {uiIcon} from './uiIcons';
import {escHtml as esc} from './core/footprints';
import type {ElsewherePreset, PresetItem} from './core/elsewherePreset';

export function renderNativePromptList(preset: ElsewherePreset, base: ElsewherePreset, locked: boolean) {
  if (!preset.entries.length) return '<p class="terminal-caption" data-empty-prompts>还没有 Prompt。点击「添加 Prompt」开始。</p>';
  let html = '';
  let group = '';
  let run = 0;
  for (const [index, entry] of preset.entries.entries()) {
    const name = esc(entry.name);
    const id = esc(entry.id);
    const label = entry.group?.trim() || 'Prompt 条目';
    if (label !== group) {
      if (run) html += '</div></details>';
      group = label;
      html += `<details class="terminal-prompt-group" data-prompt-group="${esc(label + '-' + ++run)}" open><summary>${esc(label)}<span>折叠 / 展开</span></summary><div>`;
    }
    const original = base.entries.find(item => item.id === entry.id);
    const modified = preset !== base && JSON.stringify(original) !== JSON.stringify(entry);
    const disabled = locked ? 'disabled' : '';
    html += `<div class="terminal-prompt-row${modified ? ' is-modified' : ''}" data-prompt-row="${id}" data-search="${esc(entry.name + ' ' + label)}">
      <button type="button" class="terminal-drag" data-prompt-drag="${id}" draggable="${!locked}" aria-label="拖动${name}" ${disabled}>${uiIcon('drag')}</button>
      <button type="button" class="terminal-prompt-name native-prompt-name" data-prompt-edit="${id}"><b>${name}</b></button>
      <div class="terminal-prompt-actions">
        <button type="button" data-prompt-move="up" data-id="${id}" aria-label="上移${name}" ${locked || index === 0 ? 'disabled' : ''}>${uiIcon('up')}</button>
        <button type="button" data-prompt-move="down" data-id="${id}" aria-label="下移${name}" ${locked || index === preset.entries.length - 1 ? 'disabled' : ''}>${uiIcon('down')}</button>
        <label class="terminal-row-switch"><input type="checkbox" class="preset-switch" data-prompt-enabled="${id}" aria-label="启用${name}" ${entry.enabled ? 'checked' : ''} ${disabled}></label>
        <button type="button" data-prompt-edit="${id}" aria-label="编辑${name}">${uiIcon('edit')}</button>
      </div>
    </div>`;
  }
  return html + '</div></details>';
}

export function renderNativePromptEditor(entry: PresetItem, isNew: boolean, locked: boolean) {
  const disabled = locked ? 'disabled' : '';
  return `<form data-prompt-editor>
    <div class="terminal-field-grid">
      <label>Prompt 名称<input class="field" name="prompt-name" required maxlength="200" value="${esc(entry.name)}" ${disabled}></label>
      <label>Role<select class="field" name="prompt-role" ${disabled}>${['system','assistant','user'].map(role => `<option ${entry.role === role ? 'selected' : ''}>${role}</option>`).join('')}</select></label>
    </div>
    <label class="terminal-label">Prompt 内容<textarea class="field terminal-prompt-editor" name="prompt-content" maxlength="128000" ${disabled}></textarea></label>
    <label class="terminal-label">分组（可选）<input class="field" name="prompt-group" maxlength="100" value="${esc(entry.group || '')}" ${disabled}></label>
    <p role="alert" data-editor-status class="preset-notice" hidden></p>
    <div class="terminal-editor-actions">
      ${locked ? '' : `<button class="preset-button preset-primary">保存条目</button>${isNew ? '' : '<button type="button" class="preset-button" data-entry-action="copy">复制条目</button><button type="button" class="preset-button" data-entry-action="delete">删除条目</button>'}`}
      <button type="button" class="preset-button" data-dialog-close>${locked ? '关闭' : '取消 / 关闭'}</button>
    </div>
  </form>`;
}
