// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

/** Human-readable profiles for every person visible in the office. */
export interface TeamMemberProfile {
  id: string;
  name: string;
  role: string;
  roleEn: string;
  department: string;
  description: string;
  descriptionEn: string;
  askExample: string;
  askExampleEn: string;
  talksToUser: boolean;
  slotIndex?: number;
  supervisorId?: string;
}

export const TEAM_MEMBERS: TeamMemberProfile[] = [
  {
    id: "pau",
    name: "Pau",
    role: "Project Manager (PM)",
    roleEn: "Project Manager (PM)",
    department: "guidance",
    description:
      "Convierte lo que necesitas en un plan claro, prioriza el trabajo y coordina a todo el equipo sin perder de vista el resultado.",
    descriptionEn:
      "Turns what you need into a clear plan, prioritizes the work and coordinates the whole team around the outcome.",
    askExample:
      "Quiero ordenar mi idea y decidir qué deberíamos hacer primero.",
    askExampleEn: "I want to shape my idea and decide what we should do first.",
    talksToUser: true,
  },
  {
    id: "alex",
    name: "Alex",
    role: "Coordinador de desarrollo",
    roleEn: "Development coordinator",
    department: "engineering",
    description:
      "Organiza la construcción del producto y traduce tus necesidades en tareas concretas para el equipo técnico.",
    descriptionEn:
      "Organizes product development and turns your needs into concrete tasks for the technical team.",
    askExample:
      "Necesito agregar una función nueva y quiero saber cuánto trabajo implica.",
    askExampleEn:
      "I need a new feature and want to understand the work involved.",
    talksToUser: true,
    slotIndex: 0,
  },
  {
    id: "maya",
    name: "Maya",
    role: "Estratega de crecimiento",
    roleEn: "Growth strategist",
    department: "marketing",
    description:
      "Define a quién hablarle, qué mensaje usar y qué acciones pueden atraer clientes o usuarios.",
    descriptionEn:
      "Defines who to reach, what message to use and which actions can attract customers or users.",
    askExample:
      "Ayúdame a explicar mi producto y encontrar a sus primeros usuarios.",
    askExampleEn: "Help me explain my product and find its first users.",
    talksToUser: true,
    slotIndex: 1,
  },
  {
    id: "leo",
    name: "Leo",
    role: "Asistente del usuario",
    roleEn: "User assistant",
    department: "guidance",
    description:
      "Te ayuda a entender lo que pide el equipo y te acompaña para configurar carpetas, cuentas y herramientas paso a paso.",
    descriptionEn:
      "Helps you understand what the team needs and guides you through folders, accounts and tools step by step.",
    askExample:
      "Explícame qué necesita el equipo y ayúdame a dejarlo configurado.",
    askExampleEn: "Explain what the team needs and help me get it configured.",
    talksToUser: true,
    slotIndex: 2,
  },
  {
    id: "nora",
    name: "Nora",
    role: "Especialista en privacidad",
    roleEn: "Privacy specialist",
    department: "legal",
    description:
      "Detecta riesgos legales y prepara textos de privacidad, términos y consentimientos para revisión humana.",
    descriptionEn:
      "Finds legal risks and prepares privacy, terms and consent copy for human review.",
    askExample:
      "¿Qué avisos y permisos necesito antes de publicar mi producto?",
    askExampleEn:
      "Which notices and permissions do I need before releasing my product?",
    talksToUser: true,
    slotIndex: 3,
  },
  {
    id: "sam",
    name: "Sam",
    role: "Responsable de calidad",
    roleEn: "Quality lead",
    department: "qa",
    description:
      "Prueba lo que construye el equipo, registra evidencia y bloquea entregas que todavía presentan fallas.",
    descriptionEn:
      "Tests what the team builds, records evidence and blocks deliveries that still have problems.",
    askExample:
      "Comprueba si esta entrega está realmente lista para que la use una persona.",
    askExampleEn:
      "Check whether this delivery is truly ready for someone to use.",
    talksToUser: true,
    slotIndex: 4,
  },
  {
    id: "ana",
    name: "Ana",
    role: "Guía de cuentas y herramientas",
    roleEn: "Accounts and tools guide",
    department: "operations",
    description:
      "Te acompaña en los pasos que solo tú puedes completar, como crear una cuenta o autorizar un servicio.",
    descriptionEn:
      "Guides you through steps only you can complete, such as creating an account or authorizing a service.",
    askExample:
      "No sé qué cuenta debo crear ni dónde encontrar la opción correcta.",
    askExampleEn:
      "I do not know which account to create or where to find the right option.",
    talksToUser: true,
    slotIndex: 5,
  },
  {
    id: "nico",
    name: "Nico",
    role: "Constructor de producto",
    roleEn: "Product builder",
    department: "engineering",
    description:
      "Construye pantallas y funciones a partir del plan acordado con Alex.",
    descriptionEn:
      "Builds screens and features from the plan agreed with Alex.",
    askExample:
      "Puede implementar una pantalla, formulario o flujo del producto.",
    askExampleEn: "Can implement a product screen, form or workflow.",
    talksToUser: false,
    slotIndex: 6,
    supervisorId: "alex",
  },
  {
    id: "vale",
    name: "Vale",
    role: "Redactora de contenidos",
    roleEn: "Content writer",
    department: "marketing",
    description:
      "Escribe páginas, correos y publicaciones siguiendo la estrategia definida con Maya.",
    descriptionEn:
      "Writes pages, emails and posts following the strategy defined with Maya.",
    askExample:
      "Puede preparar una página de lanzamiento o una secuencia de correos.",
    askExampleEn: "Can prepare a launch page or an email sequence.",
    talksToUser: false,
    slotIndex: 7,
    supervisorId: "maya",
  },
  {
    id: "emi",
    name: "Emi",
    role: "Diseñadora de interfaces",
    roleEn: "Interface designer",
    department: "design",
    description:
      "Convierte las necesidades del proyecto en pantallas ordenadas, comprensibles y consistentes.",
    descriptionEn:
      "Turns project needs into clear, understandable and consistent screens.",
    askExample:
      "Puede diseñar una pantalla y dejar instrucciones para construirla.",
    askExampleEn: "Can design a screen and provide build-ready guidance.",
    talksToUser: false,
    slotIndex: 8,
  },
  {
    id: "tomas",
    name: "Tomás",
    role: "Analista de cumplimiento",
    roleEn: "Compliance analyst",
    department: "legal",
    description:
      "Reúne requisitos y prepara borradores para que Nora y una persona responsable puedan revisarlos.",
    descriptionEn:
      "Collects requirements and prepares drafts for Nora and an accountable person to review.",
    askExample:
      "Puede preparar un primer borrador de política o consentimiento.",
    askExampleEn: "Can prepare a first draft of a policy or consent notice.",
    talksToUser: false,
    slotIndex: 9,
    supervisorId: "nora",
  },
  {
    id: "sol",
    name: "Sol",
    role: "Especialista en pruebas",
    roleEn: "Test specialist",
    department: "qa",
    description:
      "Ejecuta pruebas y documenta qué funcionó, qué falló y cómo repetir la comprobación.",
    descriptionEn:
      "Runs tests and documents what worked, what failed and how to repeat the check.",
    askExample: "Puede probar un recorrido completo antes de que lo apruebes.",
    askExampleEn: "Can test a complete journey before you approve it.",
    talksToUser: false,
    slotIndex: 10,
    supervisorId: "sam",
  },
  {
    id: "cami",
    name: "Cami",
    role: "Asistente de operaciones",
    roleEn: "Operations assistant",
    department: "operations",
    description:
      "Prepara listas de pasos, revisa configuraciones y deja claro cuándo necesitas intervenir.",
    descriptionEn:
      "Prepares step lists, checks configurations and makes it clear when you need to step in.",
    askExample: "Puede ordenar una configuración compleja en pasos simples.",
    askExampleEn: "Can turn a complex setup into simple steps.",
    talksToUser: false,
    slotIndex: 11,
    supervisorId: "ana",
  },
];

export const TEAM_BY_ID = Object.fromEntries(
  TEAM_MEMBERS.map((member) => [member.id, member]),
) as Record<string, TeamMemberProfile>;

export const FLOOR_SPECIALISTS = TEAM_MEMBERS.filter(
  (member) => member.slotIndex !== undefined && !member.talksToUser,
);

export const FLOOR_LEADERS = TEAM_MEMBERS.filter(
  (member) => member.slotIndex !== undefined && member.talksToUser,
);
