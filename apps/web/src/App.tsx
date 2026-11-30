// SPDX-FileCopyrightText: 2026 La Agencia contributors
// SPDX-License-Identifier: MIT

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Settings,
  LayoutList,
  ListTodo,
  Users,
  Wallet,
  Music,
  Library,
} from "lucide-react";
import {
  OfficeEngine,
  type EngineHandle,
  type NPCPlacement,
} from "./pixel/engine";
import {
  DEPARTMENT_AREAS,
  OFFICE_AREAS,
  PLAYER_SPAWN,
  ROOM_VISUALS,
} from "./pixel/office";
import { BootScreen } from "./components/BootScreen";
import { SettingsModal } from "./components/SettingsModal";
import { SprintPanel } from "./components/SprintPanel";
import { AgentsPanel } from "./components/AgentsPanel";
import { OfficeSidebar } from "./components/OfficeSidebar";
import { PokemonDialogue } from "./components/PokemonDialogue";
import { ConnectionBanner } from "./components/ConnectionBanner";
import {
  PermissionModal,
  type PermissionPayload,
} from "./components/PermissionModal";
import { CostPanel } from "./components/CostPanel";
import { ResourceCatalogPanel } from "./components/ResourceCatalogPanel";
import { OfficeMiniMap } from "./components/OfficeMiniMap";
import { OfficeActivityBar } from "./components/OfficeActivityBar";
import { api, type PreviewDTO, type ProjectDTO } from "./lib/api";
import { lookForAgent, PLAYER_PALETTE, PO_PALETTE } from "./lib/palettes";
import { sfx } from "./lib/sfx";
import { detectLocale, t, type Locale } from "./lib/i18n";
import { ensureNotifyPermission, notifyDesktop } from "./lib/notify";
import {
  isMusicPlaying,
  startAmbientMusic,
  stopAmbientMusic,
  toggleAmbientMusic,
} from "./lib/music";
import type { WorkPose } from "./pixel/sprites";
import { FLOOR_LEADERS, FLOOR_SPECIALISTS, TEAM_BY_ID } from "./lib/team";

type Phase = "boot" | "office";

export default function App() {
  const [phase, setPhase] = useState<Phase>("boot");
  const [locale, setLocale] = useState<Locale>(detectLocale());
  const [project, setProject] = useState<ProjectDTO | null>(null);
  const [online, setOnline] = useState(true);
  const [busy, setBusy] = useState(false);
  const [events, setEvents] = useState<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showAgents, setShowAgents] = useState(false);
  const [showSprints, setShowSprints] = useState(false);
  const [showTodos, setShowTodos] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [offices, setOffices] = useState<
    Array<{
      id: string;
      name: string;
      adapterId: string | null;
      projectId: string | null;
    }>
  >([]);
  const [activeOffice, setActiveOffice] = useState("main");
  const [agentCount, setAgentCount] = useState(0);
  const [talkingTo, setTalkingTo] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [dialogueLines, setDialogueLines] = useState<string[]>([]);
  const [perm, setPerm] = useState<PermissionPayload | null>(null);
  const [showCost, setShowCost] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [subConnected, setSubConnected] = useState(false);
  const [preview, setPreview] = useState<PreviewDTO | null>(null);
  const [currentAreaId, setCurrentAreaId] = useState("hall");
  const [playerTile, setPlayerTile] = useState({ ...PLAYER_SPAWN });
  const [arrivalAreaId, setArrivalAreaId] = useState<string | null>(null);
  const engineRef = useRef<EngineHandle>(null);
  const mapViewportRef = useRef<HTMLDivElement>(null);
  const arrivalTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ping = useCallback(async () => {
    try {
      await api.health();
      const h = await api.status();
      setOnline(true);
      setAgentCount(h.agents);
      const ready = Boolean(h.subscription?.ready);
      setSubConnected(ready);
      return true;
    } catch {
      setOnline(false);
      return false;
    }
  }, []);

  useEffect(() => {
    void ping();
    const iv = setInterval(() => void ping(), 4000);
    return () => clearInterval(iv);
  }, [ping]);

  useEffect(() => {
    if (phase !== "office") return;
    const centerViewport = () => {
      const viewport = mapViewportRef.current;
      if (!viewport) return;
      viewport.scrollLeft = Math.max(
        0,
        (viewport.scrollWidth - viewport.clientWidth) / 2,
      );
    };
    const frame = requestAnimationFrame(centerViewport);
    window.addEventListener("resize", centerViewport);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", centerViewport);
    };
  }, [phase]);

  useEffect(
    () => () => {
      if (arrivalTimeoutRef.current) clearTimeout(arrivalTimeoutRef.current);
    },
    [],
  );

  const handleAreaChange = useCallback((areaId: string) => {
    setCurrentAreaId(areaId);
    if (arrivalTimeoutRef.current) clearTimeout(arrivalTimeoutRef.current);
    if (areaId === "hall") {
      setArrivalAreaId(null);
      return;
    }
    setArrivalAreaId(areaId);
    arrivalTimeoutRef.current = setTimeout(() => setArrivalAreaId(null), 2400);
  }, []);

  useEffect(() => {
    void api
      .offices()
      .then((r) => setOffices(r.offices))
      .catch(() => {
        setOffices([
          { id: "main", name: "La Agencia", adapterId: null, projectId: null },
        ]);
      });
  }, []);

  useEffect(() => {
    if (!project) return;
    void api
      .preview(project.id)
      .then((result) => setPreview(result.preview))
      .catch(() => setPreview(null));
  }, [project?.id]);

  useEffect(() => {
    if (phase !== "office") return;
    void ensureNotifyPermission();
    let es: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout>;
    const connect = () => {
      es = new EventSource("/api/events");
      const pushMsg = (ev: MessageEvent) => {
        try {
          const data = JSON.parse(ev.data) as {
            message?: string;
            type?: string;
          };
          if (data.message) setEvents((e) => [...e.slice(-30), data.message!]);
        } catch {
          /* ping */
        }
      };
      [
        "agent.activity",
        "notification",
        "sprint.update",
        "task.completed",
        "usage.alert",
        "log",
        "cost.updated",
        "preview.ready",
        "trigger.fired",
        "operation.update",
        "catalog.updated",
      ].forEach((ev) => es!.addEventListener(ev, pushMsg));

      es.addEventListener("operation.update", (ev) => {
        try {
          const data = JSON.parse((ev as MessageEvent).data) as {
            payload?: { operation?: { status?: string; projectId?: string } };
          };
          const operation = data.payload?.operation;
          if (
            operation?.projectId &&
            ["review", "blocked", "failed", "cancelled"].includes(
              operation.status || "",
            )
          ) {
            void api.getProject(operation.projectId).then(setProject);
          }
        } catch {
          /* ignore malformed event */
        }
      });

      es.addEventListener("permission.request", (ev) => {
        try {
          const data = JSON.parse((ev as MessageEvent).data) as {
            message?: string;
            payload?: PermissionPayload;
          };
          if (data.payload?.id) setPerm(data.payload);
          notifyDesktop(
            "La Agencia — permiso",
            data.payload?.title || data.message || "El equipo pide permiso",
          );
        } catch {
          /* ignore */
        }
      });

      es.addEventListener("task.completed", (ev) => {
        try {
          const data = JSON.parse((ev as MessageEvent).data) as {
            message?: string;
          };
          notifyDesktop("La Agencia", data.message || "Tarea lista");
        } catch {
          /* ignore */
        }
      });

      es.addEventListener("sprint.update", (ev) => {
        try {
          const data = JSON.parse((ev as MessageEvent).data) as {
            message?: string;
          };
          notifyDesktop("Sprint", data.message || "Actualización de sprint");
        } catch {
          /* ignore */
        }
      });

      es.onerror = () => {
        es?.close();
        setOnline(false);
        retry = setTimeout(connect, 3000);
      };
    };
    connect();
    return () => {
      es?.close();
      clearTimeout(retry);
    };
  }, [phase]);

  // Ambient lo-fi only when a subscription is connected (user can toggle).
  useEffect(() => {
    if (phase === "office" && subConnected && musicOn) {
      void startAmbientMusic(true);
    } else {
      stopAmbientMusic();
    }
  }, [phase, subConnected, musicOn]);

  const enterOffice = async () => {
    setBusy(true);
    sfx.confirm();
    try {
      const ok = await ping();
      if (!ok) {
        setBusy(false);
        return;
      }
      // Resume last project or create default
      const list = await api.projects();
      let p: ProjectDTO;
      if (list.projects[0]) {
        p = await api.getProject(list.projects[0].id);
      } else {
        p = await api.createProject({ name: "Mi producto", mode: "new" });
      }
      if (p.locale) setLocale(p.locale);
      setProject(p);
      setPhase("office");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  };

  const npcs: NPCPlacement[] = useMemo(() => {
    if (!project) return [];
    const busyIds = new Set(project.busyAgentIds || []);
    const list: NPCPlacement[] = FLOOR_LEADERS.map((member, index) => {
      const look = lookForAgent(member.id, index);
      const slot = member.slotIndex ?? index;
      return {
        id: member.id,
        slotIndex: slot,
        palette: look.palette,
        accessory: look.accessory,
        hasNew: !busyIds.has(member.id),
        busy: busyIds.has(member.id),
        pose: (busyIds.has(member.id) ? "think" : "idle") as WorkPose,
        interactable: true,
        displayName: member.name,
        roleLabel:
          member.id === "leo"
            ? locale === "en"
              ? "User assistant"
              : "Asistente"
            : locale === "en"
              ? member.roleEn
              : member.role,
      };
    });

    const workersBusy = project.status === "sprinting" || busyIds.size > 0;
    FLOOR_SPECIALISTS.forEach((member, index) => {
      const slotIndex = member.slotIndex ?? FLOOR_LEADERS.length + index;
      const look = lookForAgent(member.id, slotIndex);
      const supervisorBusy = member.supervisorId
        ? busyIds.has(member.supervisorId)
        : false;
      list.push({
        id: member.id,
        slotIndex,
        palette: look.palette,
        accessory: look.accessory,
        hasNew: false,
        busy: workersBusy || supervisorBusy,
        pose: workersBusy || supervisorBusy ? "type" : "idle",
        interactable: false,
        displayName: member.name,
        roleLabel: locale === "en" ? member.roleEn : member.role,
      });
    });
    return list;
  }, [locale, project]);

  const activeAreaIds = useMemo(
    () => [
      ...new Set(
        npcs
          .filter((npc) => npc.busy)
          .map((npc) => TEAM_BY_ID[npc.id]?.department)
          .filter((areaId): areaId is string => Boolean(areaId)),
      ),
    ],
    [npcs],
  );

  const openTalk = (leaderId: string) => {
    if (!project) return;
    sfx.open();
    setTalkingTo(leaderId);
    const msgs = project.messages
      .filter(
        (m) =>
          m.agentId === leaderId ||
          (leaderId === "pau" &&
            (m.agentId === "product-owner" ||
              m.agentId === "pau" ||
              !m.agentId)),
      )
      .slice(-4)
      .map((m) => m.content);
    if (msgs.length === 0) {
      const profile = TEAM_BY_ID[leaderId];
      const description =
        locale === "en" ? profile?.descriptionEn : profile?.description;
      const example =
        locale === "en" ? profile?.askExampleEn : profile?.askExample;
      setDialogueLines([
        description ||
          (locale === "en" ? "How can I help?" : "¿En qué te ayudo?"),
        example
          ? locale === "en"
            ? `For example: “${example}”`
            : `Por ejemplo: “${example}”`
          : "",
      ]);
    } else {
      setDialogueLines(msgs.slice(-2));
    }
  };

  const handleInteract = (id: string) => {
    if (!project) return;
    if (id === "po" || id === "reception") {
      openTalk("pau");
      return;
    }
    if (id.startsWith("npc:")) {
      openTalk(id.slice(4));
      return;
    }
    if (id.startsWith("worker:")) {
      const workerId = id.slice(7);
      const profile = TEAM_BY_ID[workerId];
      const supervisor = profile?.supervisorId
        ? TEAM_BY_ID[profile.supervisorId]
        : null;
      setTalkingTo(workerId);
      setDialogueLines([
        locale === "en"
          ? profile?.descriptionEn || t(locale, "workerHint")
          : profile?.description || t(locale, "workerHint"),
        locale === "en"
          ? `Works with ${supervisor?.name || "the department lead"}. ${profile?.askExampleEn || ""}`
          : `Trabaja junto a ${supervisor?.name || "la persona responsable del área"}. ${profile?.askExample || ""}`,
      ]);
      return;
    }
    if (id === "whiteboard") {
      setShowSprints(true);
      setShowTodos(false);
      setTalkingTo("pau");
      setDialogueLines([
        locale === "en"
          ? "That's the sprint board. Check progress with the boxes."
          : "Esa es la pizarra de sprints. Mira los checks de avance.",
      ]);
      return;
    }
    if (id === "book") {
      setShowLibrary(true);
      return;
    }
    if (id === "kitchen") {
      setShowTodos(true);
      setShowSprints(false);
      setTalkingTo("ana");
      setDialogueLines([
        locale === "en"
          ? "This is the operations room. I keep the steps that require your participation in My tasks."
          : "Esta es la sala de operaciones. En Mis pendientes guardo los pasos que necesitan tu participación.",
      ]);
    }
  };

  const sendChat = async () => {
    if (
      !project ||
      !chatInput.trim() ||
      busy ||
      !talkingTo ||
      talkingTo === "hint" ||
      !TEAM_BY_ID[talkingTo]?.talksToUser
    )
      return;
    const msg = chatInput.trim();
    setChatInput("");
    setBusy(true);
    setDialogueLines((l) => [...l, `› ${msg}`]);
    try {
      const { project: p, reply } = await api.chat(project.id, msg, talkingTo);
      setProject(p);
      setDialogueLines((lines) => [...lines.slice(-6), reply]);
      sfx.open();
    } catch (e) {
      setDialogueLines((l) => [
        ...l,
        e instanceof Error ? e.message : "Error de chat",
      ]);
    } finally {
      setBusy(false);
    }
  };

  const plan = async () => {
    if (!project) return;
    setBusy(true);
    try {
      const { project: p } = await api.planSprint(project.id);
      setProject(p);
      sfx.confirm();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  };

  const run = async (sprintId: string) => {
    if (!project) return;
    setBusy(true);
    try {
      const { operation } = await api.runSprint(project.id, sprintId);
      void (async () => {
        for (let attempt = 0; attempt < 900; attempt += 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          const current = (await api.operation(operation.id)).operation;
          if (
            ["review", "blocked", "failed", "cancelled"].includes(
              current.status,
            )
          ) {
            setProject(await api.getProject(current.projectId));
            return;
          }
        }
      })().catch(() => {
        setOnline(false);
      });
      setTalkingTo("pau");
      setDialogueLines([
        locale === "en"
          ? "The sprint is waiting for your permission. Work starts only after you approve it."
          : "El sprint espera tu permiso. El trabajo comienza solo después de aprobarlo.",
      ]);
      sfx.confirm();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(false);
    }
  };

  const speaker =
    talkingTo && talkingTo !== "hint" ? TEAM_BY_ID[talkingTo] : null;
  const currentArea =
    OFFICE_AREAS.find((area) => area.id === currentAreaId) ??
    OFFICE_AREAS[OFFICE_AREAS.length - 1];
  const arrivalArea = arrivalAreaId
    ? OFFICE_AREAS.find((area) => area.id === arrivalAreaId)
    : null;
  const isExampleProject = /^demo\b/i.test(project?.name || "");
  const projectDisplayName =
    project?.name.replace(/^demo\s*/i, "").trim() ||
    (locale === "en" ? "My project" : "Mi proyecto");
  const statusLabels: Record<string, { es: string; en: string }> = {
    setup: { es: "Preparando el equipo", en: "Preparing the team" },
    idle: { es: "Sin trabajo activo", en: "No active work" },
    planning: { es: "Planificando", en: "Planning" },
    sprinting: { es: "Equipo trabajando", en: "Team working" },
    review: { es: "Esperando tu revisión", en: "Waiting for your review" },
    blocked: { es: "Necesita atención", en: "Needs attention" },
  };
  const projectStatus =
    statusLabels[project?.status || "idle"]?.[locale] || project?.status || "";
  const pendingTodoCount =
    project?.userTodos?.filter((todo) => todo.status !== "done").length ?? 0;

  if (phase === "boot") {
    return (
      <div className="h-dvh w-full relative">
        <ConnectionBanner
          online={online}
          locale={locale}
          onReconnect={() => void ping()}
        />
        <BootScreen
          locale={locale}
          onEnter={() => {
            void enterOffice();
          }}
        />
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/40 pointer-events-none">
            <div className="font-pixel text-[10px] text-sun">
              {t(locale, "connecting")}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-dvh bg-arcade text-cream">
      <ConnectionBanner
        online={online}
        locale={locale}
        onReconnect={() => void ping()}
      />

      <OfficeSidebar
        locale={locale}
        offices={
          offices.length
            ? offices
            : [
                {
                  id: "main",
                  name: project?.name || "La Agencia",
                  adapterId: project?.primaryAdapter || null,
                  projectId: project?.id || null,
                },
              ]
        }
        activeId={activeOffice}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onSelect={(id) => setActiveOffice(id)}
        onNew={() => setShowSettings(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="app-header">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <div className="font-pixel text-[10px] text-sun">LA AGENCIA</div>
              <div className="truncate text-base font-semibold text-cream">
                {projectDisplayName}
              </div>
              {isExampleProject && (
                <span
                  className="sample-note"
                  title={
                    locale === "en"
                      ? "This project contains sample data"
                      : "Este proyecto contiene datos de ejemplo"
                  }
                >
                  {locale === "en" ? "Sample" : "Ejemplo"}
                </span>
              )}
            </div>
            <div className="mt-1 text-sm font-medium text-cream/85">
              {projectStatus}
            </div>
          </div>
          <div
            className="app-actions"
            aria-label={
              locale === "en" ? "Project actions" : "Acciones del proyecto"
            }
          >
            <div className="app-action-group app-action-contextual">
              <button
                type="button"
                className="hud-btn hud-btn-contextual"
                aria-label={t(locale, "todos")}
                aria-pressed={showTodos}
                onClick={() => {
                  setShowTodos((value) => !value);
                  setShowSprints(false);
                }}
              >
                <ListTodo className="h-4 w-4" />
                <span className="action-label">{t(locale, "todos")}</span>
                {pendingTodoCount > 0 && (
                  <span
                    className="action-count"
                    aria-label={`${pendingTodoCount}`}
                  >
                    {pendingTodoCount}
                  </span>
                )}
              </button>
            </div>

            <div className="app-action-group app-action-primary">
              <button
                type="button"
                className="hud-btn hud-btn-primary"
                aria-label={t(locale, "sprints")}
                aria-pressed={showSprints}
                onClick={() => {
                  setShowSprints((value) => !value);
                  setShowTodos(false);
                }}
              >
                <LayoutList className="h-4 w-4" />
                <span className="action-label">{t(locale, "sprints")}</span>
              </button>
              <button
                type="button"
                className="hud-btn hud-btn-primary"
                aria-label={t(locale, "team")}
                onClick={() => setShowAgents(true)}
              >
                <Users className="h-4 w-4" />
                <span className="action-label">{t(locale, "team")}</span>
              </button>
              <button
                type="button"
                className="hud-btn hud-btn-primary"
                aria-label={t(locale, "settings")}
                onClick={() => setShowSettings(true)}
              >
                <Settings className="h-4 w-4" />
                <span className="action-label">{t(locale, "settings")}</span>
              </button>
            </div>

            <div className="app-action-group app-action-secondary">
              <button
                type="button"
                className="hud-btn"
                aria-label={locale === "en" ? "Costs" : "Costos"}
                onClick={() => setShowCost(true)}
              >
                <Wallet className="h-4 w-4" />
                <span className="action-label">
                  {locale === "en" ? "Costs" : "Costos"}
                </span>
              </button>
              <button
                type="button"
                className="hud-btn"
                aria-label={locale === "en" ? "Library" : "Biblioteca"}
                onClick={() => setShowLibrary(true)}
              >
                <Library className="h-4 w-4" />
                <span className="action-label">
                  {locale === "en" ? "Library" : "Biblioteca"}
                </span>
              </button>
              <button
                type="button"
                className="hud-btn"
                aria-label={`${locale === "en" ? "Ambient" : "Ambiente"}: ${
                  musicOn || isMusicPlaying()
                    ? locale === "en"
                      ? "on"
                      : "activo"
                    : locale === "en"
                      ? "off"
                      : "apagado"
                }`}
                title={
                  subConnected
                    ? locale === "en"
                      ? "Ambient lo-fi sound"
                      : "Música ambiente lo-fi"
                    : locale === "en"
                      ? "Connect an account to enable ambient sound"
                      : "Conecta una cuenta para activar la música"
                }
                onClick={() => {
                  if (!subConnected) return;
                  void toggleAmbientMusic(true).then((on) => setMusicOn(on));
                }}
              >
                <Music className="h-4 w-4" />
                <span className="action-label">
                  {locale === "en" ? "Ambient" : "Ambiente"}
                </span>
                <span className="sr-only">
                  {musicOn || isMusicPlaying()
                    ? locale === "en"
                      ? "on"
                      : "activo"
                    : locale === "en"
                      ? "off"
                      : "apagado"}
                </span>
              </button>
              <button
                type="button"
                className="language-btn"
                onClick={() => setLocale((l) => (l === "es" ? "en" : "es"))}
                aria-label={
                  locale === "es" ? "Cambiar a inglés" : "Switch to Spanish"
                }
              >
                {locale === "es" ? "EN" : "ES"}
              </button>
            </div>
          </div>
        </header>

        <div className="workspace-layout">
          <main className="relative flex min-w-0 flex-1 flex-col items-center">
            <section className="location-bar" aria-label={t(locale, "rooms")}>
              <div className="min-w-0 flex-1">
                <div
                  className="text-xs font-semibold text-cream"
                  data-testid="current-area"
                >
                  {locale === "en" ? currentArea.labelEn : currentArea.label}
                </div>
                <div className="mt-1 text-sm leading-relaxed text-cream/85">
                  {locale === "en"
                    ? currentArea.purposeEn
                    : currentArea.purpose}
                </div>
              </div>
              <nav className="room-links" aria-label={t(locale, "goToRoom")}>
                {DEPARTMENT_AREAS.map((area) => (
                  <button
                    key={area.id}
                    type="button"
                    className={
                      currentAreaId === area.id
                        ? "room-link room-link-active"
                        : "room-link"
                    }
                    onClick={() =>
                      engineRef.current?.walkTo(area.entry.x, area.entry.y)
                    }
                    title={locale === "en" ? area.purposeEn : area.purpose}
                  >
                    <span
                      className="room-link-dot"
                      style={{ backgroundColor: ROOM_VISUALS[area.id].accent }}
                      aria-hidden="true"
                    />
                    {locale === "en" ? area.labelEn : area.label}
                  </button>
                ))}
              </nav>
            </section>

            <div className="arcade-frame relative w-full max-w-[820px]">
              <div className="office-viewport" ref={mapViewportRef}>
                <OfficeEngine
                  ref={engineRef}
                  npcs={npcs}
                  playerPalette={PLAYER_PALETTE}
                  playerAccessory="none"
                  poPalette={PO_PALETTE}
                  onInteract={handleInteract}
                  onAreaChange={handleAreaChange}
                  onPlayerMove={setPlayerTile}
                  locale={locale}
                  poDisplayName={TEAM_BY_ID.pau.name}
                  poRoleLabel={
                    locale === "en" ? "Project Manager" : "PM del proyecto"
                  }
                  controlsEnabled={
                    !showSettings &&
                    !showAgents &&
                    !showLibrary &&
                    !showCost &&
                    !perm &&
                    !talkingTo &&
                    online
                  }
                />
              </div>

              <OfficeMiniMap
                locale={locale}
                currentAreaId={currentAreaId}
                playerTile={playerTile}
              />

              {arrivalArea && (
                <div className="arrival-toast" role="status" aria-live="polite">
                  <span
                    className="arrival-symbol"
                    style={{
                      backgroundColor: ROOM_VISUALS[arrivalArea.id].accent,
                    }}
                    aria-hidden="true"
                  >
                    {ROOM_VISUALS[arrivalArea.id].symbol}
                  </span>
                  <span>
                    <strong>
                      {locale === "en" ? "You entered" : "Entraste a"}{" "}
                      {locale === "en"
                        ? arrivalArea.labelEn
                        : arrivalArea.label}
                    </strong>
                    <span>
                      {locale === "en"
                        ? arrivalArea.purposeEn
                        : arrivalArea.purpose}
                    </span>
                  </span>
                </div>
              )}

              {talkingTo && (
                <PokemonDialogue
                  speakerName={
                    talkingTo === "hint" ? "…" : speaker?.name || talkingTo
                  }
                  speakerRole={
                    talkingTo === "hint"
                      ? undefined
                      : locale === "en"
                        ? speaker?.roleEn
                        : speaker?.role
                  }
                  lines={dialogueLines}
                  input={chatInput}
                  onInput={setChatInput}
                  onSend={() => void sendChat()}
                  onClose={() => {
                    setTalkingTo(null);
                    setChatInput("");
                  }}
                  busy={busy}
                  placeholder={t(locale, "typeHere")}
                  sendLabel={t(locale, "send")}
                  talkingToLabel={t(locale, "talkingTo")}
                  closeLabel={locale === "en" ? "Close" : "Cerrar"}
                  busyLabel={
                    locale === "en"
                      ? "Preparing an answer…"
                      : "Preparando respuesta…"
                  }
                  readOnly={!speaker?.talksToUser}
                />
              )}
            </div>
            <div className="map-help">
              <span>{t(locale, "talkHint")}</span>
              {agentCount > 0 && (
                <span>
                  {locale === "en"
                    ? `${agentCount} specialists available`
                    : `${agentCount} especialistas disponibles`}
                </span>
              )}
            </div>
            <OfficeActivityBar
              locale={locale}
              activeAreaIds={activeAreaIds}
              currentAreaId={currentAreaId}
              projectStatus={project?.status || "idle"}
              latestEvent={events.at(-1)}
            />
          </main>

          {(showSprints || showTodos) && (
            <aside className="work-drawer">
              {showSprints && project && (
                <div className="min-h-0 flex-1 overflow-hidden">
                  <SprintPanel
                    project={project}
                    locale={locale}
                    busy={busy}
                    onPlan={() => void plan()}
                    onRun={(id) => void run(id)}
                    preview={preview}
                    onStartPreview={() => {
                      void api
                        .startPreview(project.id)
                        .then((result) => {
                          if (result.preview) setPreview(result.preview);
                        })
                        .catch((error) =>
                          alert(
                            error instanceof Error
                              ? error.message
                              : "No se pudo iniciar la preview",
                          ),
                        );
                    }}
                    onSharePreview={() => {
                      void api
                        .requestPreviewShare(project.id)
                        .catch((error) =>
                          alert(
                            error instanceof Error
                              ? error.message
                              : "No se pudo solicitar el enlace",
                          ),
                        );
                    }}
                    onStopShare={() => {
                      void api.stopPreviewShare(project.id).then(() => {
                        void api
                          .preview(project.id)
                          .then((result) => setPreview(result.preview));
                      });
                    }}
                    onFeedback={(id, decision, comment) => {
                      void (async () => {
                        setBusy(true);
                        try {
                          const { project: p } = await api.feedback(
                            project.id,
                            id,
                            decision,
                            comment,
                          );
                          setProject(p);
                        } finally {
                          setBusy(false);
                        }
                      })();
                    }}
                  />
                </div>
              )}
              {showTodos && project && (
                <section className="pixel-panel h-full overflow-auto p-4 text-sm text-ink">
                  <h2 className="text-lg font-semibold">
                    {t(locale, "todos")}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    {locale === "en"
                      ? "Only steps that require your participation appear here."
                      : "Aquí aparecen solo los pasos que necesitan tu participación."}
                  </p>
                  {!(project.userTodos && project.userTodos.length) && (
                    <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                      {t(locale, "noTodos")}
                    </p>
                  )}
                  {project.userTodos?.map((todo) => (
                    <div
                      key={todo.id}
                      className="mt-4 border border-ink/25 p-3"
                    >
                      <div className="text-sm font-semibold">
                        <span className="mr-2 text-xs text-ink-soft">
                          {todo.status === "done"
                            ? locale === "en"
                              ? "Done"
                              : "Listo"
                            : locale === "en"
                              ? "Pending"
                              : "Pendiente"}
                        </span>
                        {todo.title}
                      </div>
                      {todo.link && (
                        <a
                          className="text-[10px] text-blue-700 underline break-all"
                          href={todo.link}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {todo.link}
                        </a>
                      )}
                      <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-relaxed">
                        {todo.steps.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ol>
                      {todo.status !== "done" && (
                        <button
                          type="button"
                          className="pixel-btn mt-3"
                          onClick={() => {
                            void api
                              .completeTodo(project.id, todo.id)
                              .then(setProject);
                          }}
                        >
                          {t(locale, "markDone")}
                        </button>
                      )}
                    </div>
                  ))}
                </section>
              )}
            </aside>
          )}
        </div>
      </div>

      {perm && (
        <PermissionModal
          request={perm}
          onResolve={(decision) => {
            void api
              .resolvePermission(perm.id, decision)
              .then(async () => {
                if (
                  decision !== "deny" &&
                  perm.kind === "deploy_production" &&
                  project
                ) {
                  const result = await api.confirmPreviewShare(
                    project.id,
                    perm.id,
                  );
                  setPreview(result.preview);
                }
                if (
                  decision !== "deny" &&
                  perm.kind === "shell_dangerous" &&
                  project
                ) {
                  const result = await api.confirmPreviewStart(
                    project.id,
                    perm.id,
                  );
                  setPreview(result.preview);
                }
                if (
                  decision !== "deny" &&
                  perm.kind === "acquire_resource" &&
                  perm.technicalDetail &&
                  project
                ) {
                  await api.confirmResourceInstall(
                    perm.technicalDetail,
                    project.id,
                    perm.id,
                  );
                  window.dispatchEvent(new Event("agency:resources-updated"));
                }
                if (
                  decision !== "deny" &&
                  perm.kind === "delete_files" &&
                  perm.technicalDetail &&
                  project
                ) {
                  await api.confirmResourceRemoval(
                    perm.technicalDetail,
                    project.id,
                    perm.id,
                  );
                  window.dispatchEvent(new Event("agency:resources-updated"));
                }
                if (
                  decision !== "deny" &&
                  perm.kind === "activate_resource" &&
                  perm.technicalDetail &&
                  project
                ) {
                  await api.confirmResourceActivation(
                    perm.technicalDetail,
                    project.id,
                    perm.id,
                  );
                  window.dispatchEvent(new Event("agency:resources-updated"));
                }
              })
              .finally(() => setPerm(null));
          }}
        />
      )}
      <CostPanel open={showCost} onClose={() => setShowCost(false)} />
      {showLibrary && (
        <ResourceCatalogPanel
          locale={locale}
          projectId={project?.id || ""}
          onClose={() => setShowLibrary(false)}
        />
      )}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showAgents && project && (
        <AgentsPanel
          hired={project.hiredAgentIds}
          locale={locale}
          onClose={() => setShowAgents(false)}
          onVisitArea={(areaId) => {
            const area = OFFICE_AREAS.find((item) => item.id === areaId);
            if (area) engineRef.current?.walkTo(area.entry.x, area.entry.y);
          }}
          onHire={(ids) => {
            void api.hire(project.id, ids).then((p) => {
              setProject(p);
              setShowAgents(false);
              sfx.confirm();
            });
          }}
        />
      )}
    </div>
  );
}
