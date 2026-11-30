// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

/** Bottom dialogue box — Pokémon style */

export function PokemonDialogue({
  speakerName,
  speakerRole,
  lines,
  input,
  onInput,
  onSend,
  onClose,
  busy,
  placeholder,
  sendLabel,
  talkingToLabel,
  closeLabel,
  busyLabel,
  readOnly = false,
}: {
  speakerName: string;
  speakerRole?: string;
  lines: string[];
  input: string;
  onInput: (v: string) => void;
  onSend: () => void;
  onClose: () => void;
  busy?: boolean;
  placeholder: string;
  sendLabel: string;
  talkingToLabel: string;
  closeLabel: string;
  busyLabel: string;
  readOnly?: boolean;
}) {
  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-0 z-30 px-2 pb-2 sm:px-4 sm:pb-3">
      <div className="pixel-panel mx-auto max-w-3xl overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-ink bg-cream-dark px-4 py-3">
          <div>
            <div className="text-xs text-ink-soft">{talkingToLabel}</div>
            <div className="mt-0.5 text-base font-semibold text-ink">
              {speakerName}
              {speakerRole ? (
                <span className="ml-2 text-sm font-normal text-ink-soft">
                  · {speakerRole}
                </span>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            className="text-sm font-semibold text-ink-soft underline"
            onClick={onClose}
          >
            {closeLabel}
          </button>
        </div>
        <div className="max-h-36 space-y-2 overflow-y-auto px-3 py-2 text-sm leading-relaxed text-ink whitespace-pre-wrap">
          {lines.length === 0 && <p className="text-ink-soft text-xs">…</p>}
          {lines.map((l, i) => (
            <p key={i}>{l}</p>
          ))}
          {busy && (
            <p className="text-xs font-semibold text-ink-soft">{busyLabel}</p>
          )}
        </div>
        {!readOnly && (
          <div className="flex gap-2 border-t-2 border-ink p-3">
            <input
              className="min-w-0 flex-1 border-2 border-ink px-2 py-2 text-sm text-ink"
              value={input}
              disabled={busy}
              placeholder={placeholder}
              onChange={(e) => onInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onSend();
              }}
              autoFocus
            />
            <button
              type="button"
              className="pixel-btn pixel-btn-primary shrink-0"
              disabled={busy || !input.trim()}
              onClick={onSend}
            >
              {sendLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
