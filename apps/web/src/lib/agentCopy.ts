// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import type { Locale } from "./i18n";

export interface CatalogAgentSummary {
  department: string;
  description: string;
  useWhen: string;
}

interface AgentLike {
  name: string;
  type: string;
  category: string;
}

const TYPE_COPY: Record<
  string,
  {
    es: { department: string; work: string; useWhen: string };
    en: { department: string; work: string; useWhen: string };
  }
> = {
  core: {
    es: {
      department: "Coordinación",
      work: "organiza el trabajo y mantiene al equipo enfocado en el resultado acordado",
      useWhen: "necesites ordenar el proyecto o decidir el siguiente paso",
    },
    en: {
      department: "Coordination",
      work: "organizes the work and keeps the team focused on the agreed outcome",
      useWhen: "you need to shape the project or choose the next step",
    },
  },
  engineering: {
    es: {
      department: "Producto y tecnología",
      work: "construye o corrige una parte concreta del producto",
      useWhen:
        "necesites crear una función, integrar un servicio o resolver una falla",
    },
    en: {
      department: "Product and technology",
      work: "builds or fixes a specific part of the product",
      useWhen: "you need a feature, a service integration or a bug fixed",
    },
  },
  data: {
    es: {
      department: "Datos",
      work: "ordena, transforma o analiza información para que pueda usarse con confianza",
      useWhen:
        "tengas datos desordenados, reportes o decisiones que requieren evidencia",
    },
    en: {
      department: "Data",
      work: "organizes, transforms or analyzes information so it can be used with confidence",
      useWhen:
        "you have messy data, reporting needs or evidence-based decisions",
    },
  },
  devops: {
    es: {
      department: "Operaciones técnicas",
      work: "prepara la publicación y el funcionamiento continuo del producto",
      useWhen:
        "necesites publicar, configurar un dominio o mantener un servicio estable",
    },
    en: {
      department: "Technical operations",
      work: "prepares product releases and ongoing operation",
      useWhen:
        "you need to publish, configure a domain or keep a service stable",
    },
  },
  "qa-security": {
    es: {
      department: "Calidad y seguridad",
      work: "comprueba el producto, busca fallas y guarda evidencia de las pruebas",
      useWhen:
        "quieras saber si una entrega funciona y es segura antes de aprobarla",
    },
    en: {
      department: "Quality and security",
      work: "checks the product, finds problems and keeps test evidence",
      useWhen:
        "you want to know whether a delivery works and is safe before approval",
    },
  },
  design: {
    es: {
      department: "Diseño y experiencia",
      work: "hace que pantallas, recorridos y textos sean más fáciles de entender",
      useWhen: "una experiencia se sienta confusa, apretada o difícil de usar",
    },
    en: {
      department: "Design and experience",
      work: "makes screens, journeys and wording easier to understand",
      useWhen: "an experience feels confusing, cramped or difficult to use",
    },
  },
  product: {
    es: {
      department: "Descubrimiento de producto",
      work: "investiga necesidades y convierte una idea en una propuesta comprobable",
      useWhen: "aún estés definiendo el problema, el usuario o la prioridad",
    },
    en: {
      department: "Product discovery",
      work: "researches needs and turns an idea into a testable proposition",
      useWhen: "you are still defining the problem, user or priority",
    },
  },
  business: {
    es: {
      department: "Negocio y operaciones",
      work: "ordena decisiones comerciales, procesos y prioridades",
      useWhen:
        "necesites un modelo de negocio, un proceso o una decisión operativa",
    },
    en: {
      department: "Business and operations",
      work: "structures commercial decisions, processes and priorities",
      useWhen: "you need a business model, process or operating decision",
    },
  },
  marketing: {
    es: {
      department: "Marketing y crecimiento",
      work: "prepara mensajes y acciones para llegar a clientes o usuarios",
      useWhen: "necesites explicar, lanzar o hacer crecer tu producto",
    },
    en: {
      department: "Marketing and growth",
      work: "prepares messages and actions to reach customers or users",
      useWhen: "you need to explain, launch or grow your product",
    },
  },
  legal: {
    es: {
      department: "Legal y privacidad",
      work: "detecta requisitos y prepara documentos para revisión responsable",
      useWhen:
        "necesites privacidad, términos, consentimientos o una revisión de riesgos",
    },
    en: {
      department: "Legal and privacy",
      work: "identifies requirements and prepares documents for accountable review",
      useWhen: "you need privacy, terms, consent or a risk review",
    },
  },
  onboarding: {
    es: {
      department: "Cuentas y herramientas",
      work: "explica configuraciones complejas en pasos claros y verificables",
      useWhen: "necesites conectar una cuenta, herramienta o servicio externo",
    },
    en: {
      department: "Accounts and tools",
      work: "explains complex setup in clear, verifiable steps",
      useWhen: "you need to connect an account, tool or external service",
    },
  },
  industry: {
    es: {
      department: "Experiencia sectorial",
      work: "aporta criterios propios de una industria al proyecto",
      useWhen:
        "tu producto necesite considerar reglas o hábitos de un sector específico",
    },
    en: {
      department: "Industry expertise",
      work: "brings industry-specific criteria into the project",
      useWhen:
        "your product must account for the rules or habits of a specific field",
    },
  },
  "harness-ops": {
    es: {
      department: "Coordinación avanzada",
      work: "controla cómo colaboran varios especialistas y cuándo deben detenerse",
      useWhen:
        "el trabajo sea largo, repetitivo o requiera varias comprobaciones",
    },
    en: {
      department: "Advanced coordination",
      work: "controls how multiple specialists collaborate and when they should stop",
      useWhen: "work is long-running, repetitive or requires several checks",
    },
  },
};

const FALLBACK = TYPE_COPY.core;

export function describeCatalogAgent(
  agent: AgentLike,
  locale: Locale,
): CatalogAgentSummary {
  const copy = (TYPE_COPY[agent.type] ?? FALLBACK)[locale];
  return {
    department: copy.department,
    description:
      locale === "en"
        ? `${agent.name} ${copy.work}.`
        : `${agent.name} ${copy.work}.`,
    useWhen:
      locale === "en"
        ? `Use this specialist when ${copy.useWhen}.`
        : `Úsalo cuando ${copy.useWhen}.`,
  };
}
