// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

export type Locale = "es" | "en";

const dict = {
  es: {
    enterOffice: "Entrar a la oficina",
    connecting: "Abriendo la oficina…",
    offlineTitle: "La Agencia se desconectó",
    offlineBody:
      "No te preocupes. Pulsa el botón verde para volver a conectar. Si no funciona, cierra y vuelve a abrir La Agencia. En desarrollo: npm run agency.",
    reconnect: "Reconectar",
    settings: "Conexiones",
    sprints: "Trabajo",
    team: "Equipo",
    todos: "Mis pendientes",
    queue: "Cola de trabajo",
    talkHint:
      "Haz clic para caminar · usa WASD o las flechas · F o E para hablar",
    talkingTo: "Hablando con",
    send: "Enviar",
    typeHere: "Escribe aquí…",
    workerHint:
      "Este especialista trabaja con la persona responsable de su área.",
    rooms: "Salas de la oficina",
    goToRoom: "Ir a un departamento",
    offices: "Oficinas",
    newOffice: "Nueva oficina",
    epic: "Épica",
    sprintOf: "Sprint",
    of: "de",
    planSprint: "Planificar sprint",
    runSprint: "Ejecutar",
    approve: "Aprobar",
    changes: "Pedir cambios",
    markDone: "Hecho",
    noTodos: "Leo te avisará si necesitas configurar una cuenta o herramienta.",
  },
  en: {
    enterOffice: "Enter the office",
    connecting: "Opening the office…",
    offlineTitle: "La Agencia disconnected",
    offlineBody:
      "No worries. Press the green button to reconnect. If that fails, close and reopen La Agencia. For development: npm run agency.",
    reconnect: "Reconnect",
    settings: "Connections",
    sprints: "Work",
    team: "Team",
    todos: "My todos",
    queue: "Work queue",
    talkHint: "Click to walk · use WASD or arrow keys · press F or E to talk",
    talkingTo: "Talking to",
    send: "Send",
    typeHere: "Type here…",
    workerHint:
      "This specialist works with the person responsible for the area.",
    rooms: "Office rooms",
    goToRoom: "Go to a department",
    offices: "Offices",
    newOffice: "New office",
    epic: "Epic",
    sprintOf: "Sprint",
    of: "of",
    planSprint: "Plan sprint",
    runSprint: "Run",
    approve: "Approve",
    changes: "Request changes",
    markDone: "Done",
    noTodos: "Leo will tell you if you need to configure an account or tool.",
  },
} as const;

export function t(locale: Locale, key: keyof (typeof dict)["es"]): string {
  return dict[locale][key] || dict.es[key];
}

export function detectLocale(): Locale {
  const lang = navigator.language?.toLowerCase() || "es";
  return lang.startsWith("en") ? "en" : "es";
}
