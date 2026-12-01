"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  BaseEdge,
  Controls,
  EdgeLabelRenderer,
  getBezierPath,
  Handle,
  Position,
  type Connection,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
  type ReactFlowInstance,
} from "@xyflow/react";
import "./canvas.css";
import { LessonWorkbench } from "@/components/lesson-view/lesson-view";
import { Button, Icon, Plate, Tag } from "@/components/ui";
import { cn } from "@/lib/cn";
import { EXTERNAL } from "@/lib/external";
import { OperationNode, socketPortClassName, type CustomOperationSpec } from "./nodes";
import { SourcePreview } from "./source-preview";
import { shuffleChoices } from "./choices.mjs";
import { generatePowerRule } from "./power-generator.mjs";
import {
  POWER_OPERATION_IDS,
  POWER_SOURCE_HANDLE,
  POWER_TARGET_HANDLE,
  REQUEST_NODE_ID,
  checkPowerAnswer,
  decodePowerProgress,
  encodePowerProgress,
  evaluatePowerCase,
  initialPowerState,
  powerGraphFor,
  powerProgressFor,
  transitionPower,
  type PowerAction,
  type PowerCaseEvaluation,
  type PowerExerciseDefinition,
  type PowerLessonState,
  type PowerOperationId,
} from "./power-exercise";
import wiringStyles from "./wiring-preview.module.css";

type PowerNodeData = {
  kind: "power-op" | "power-request";
  spec: CustomOperationSpec;
  connected: boolean;
  selected: boolean;
  ariaHandleLabel: string;
};

type PowerFlowNode = Node<PowerNodeData, "power">;

const WORLD_CONTRACTS_COMMIT = "e1eff82e84f89d4ed66bbcfd5949c9f3a817bd99";
const GRID_LOAD_URL = `https://github.com/evefrontier/world-contracts/blob/${WORLD_CONTRACTS_COMMIT}/contracts/power/sources/grid_load.move#L173-L212`;

function PowerCanvasNode({ data }: NodeProps<PowerFlowNode>) {
  if (data.kind === "power-op") {
    return (
      <OperationNode
        compact
        spec={data.spec}
        execOutConnected={data.connected}
        selected={data.selected}
        handles={{
          [POWER_SOURCE_HANDLE]: (
            <Handle
              type="source"
              position={Position.Right}
              id={POWER_SOURCE_HANDLE}
              role="group"
              className={socketPortClassName({ direction: "out", type: "execution", connected: data.connected })}
              aria-label={data.ariaHandleLabel}
            />
          ),
        }}
      />
    );
  }

  return (
    <OperationNode
      compact
      spec={data.spec}
      execInConnected={data.connected}
      selected={data.selected}
      handles={{
        [POWER_TARGET_HANDLE]: (
          <Handle
            type="target"
            position={Position.Left}
            id={POWER_TARGET_HANDLE}
            role="group"
            className={socketPortClassName({ direction: "in", type: "execution", connected: data.connected })}
            aria-label={data.ariaHandleLabel}
          />
        ),
      }}
    />
  );
}

type PowerEdgeData = {
  hovered: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onRemove: () => void;
};

type PowerFlowEdge = Edge<PowerEdgeData, "removable">;

function RemovableEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
  selected,
  data,
}: EdgeProps<PowerFlowEdge>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const showButton = Boolean(data?.hovered || selected);

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={style} markerEnd={markerEnd} interactionWidth={32} />
      <EdgeLabelRenderer>
        <div
          className={cn(
            "nodrag nopan absolute z-10 transition-opacity duration-150 motion-reduce:transition-none",
            showButton ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
          )}
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
          }}
          onMouseEnter={data?.onEnter}
          onMouseLeave={data?.onLeave}
        >
          <button
            type="button"
            tabIndex={showButton ? 0 : -1}
            aria-label="Remove wire"
            title="Remove wire"
            onClick={(event) => {
              event.stopPropagation();
              data?.onRemove();
            }}
            className={cn(
              "grid size-9 cursor-pointer place-items-center border-2 border-background bg-danger text-background shadow-md transition-colors",
              "hover:border-danger hover:bg-foreground hover:text-background",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
              "forced-colors:border-[ButtonText] forced-colors:bg-[Canvas] forced-colors:text-[ButtonText]",
            )}
          >
            <Icon name="cross" className="size-4" />
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

const nodeTypes = { power: PowerCanvasNode };
const edgeTypes = { removable: RemovableEdge };

const listeners = new Map<string, Set<() => void>>();
const memoryStore = new Map<string, string | null>();

function emitStoreChange(key: string) {
  const keyListeners = listeners.get(key);
  if (!keyListeners) return;
  for (const listener of keyListeners) listener();
}

function subscribeStorage(key: string, callback: () => void) {
  let keyListeners = listeners.get(key);
  if (!keyListeners) {
    keyListeners = new Set();
    listeners.set(key, keyListeners);
  }
  keyListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === key) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    keyListeners.delete(callback);
    if (keyListeners.size === 0) listeners.delete(key);
    window.removeEventListener("storage", onStorage);
  };
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function writeStorage(key: string, value: string): boolean {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
    emitStoreChange(key);
    return true;
  } catch {
    emitStoreChange(key);
    return false;
  }
}

function removeStorage(key: string): boolean {
  memoryStore.delete(key);
  try {
    window.localStorage.removeItem(key);
    emitStoreChange(key);
    return true;
  } catch {
    emitStoreChange(key);
    return false;
  }
}

type CheckFeedback = {
  kind: "correct" | "incorrect" | "prerequisite";
  message: string;
};

export type PowerWorkbenchProps = {
  exercise: PowerExerciseDefinition;
  storageKey?: string;
};

export function PowerWorkbench({
  exercise,
  storageKey = `frontier.lesson.${exercise.id}`,
}: PowerWorkbenchProps) {
  const casesHeadingId = useId();
  const defaultSnapshot = useMemo(() => encodePowerProgress(exercise, initialPowerState(exercise)), [exercise]);
  const subscribe = useCallback((cb: () => void) => subscribeStorage(storageKey, cb), [storageKey]);
  const rawStored = useSyncExternalStore(
    subscribe,
    () => readStorage(storageKey),
    () => defaultSnapshot,
  );

  const decoded = useMemo(() => decodePowerProgress(exercise, rawStored), [exercise, rawStored]);
  const state: PowerLessonState = decoded.state;

  const [checkFeedback, setCheckFeedback] = useState<CheckFeedback | null>(null);
  const [shuffleSeed, setShuffleSeed] = useState<number>(() => Math.floor(Math.random() * 0xffffffff));
  const [storageNotice, setStorageNotice] = useState("");
  const [trace, setTrace] = useState<string>(REQUEST_NODE_ID);
  const [caseEval, setCaseEval] = useState<PowerCaseEvaluation | null>(null);
  const [canvasMessage, setCanvasMessage] = useState<string>("");
  const [flowLayout, setFlowLayout] = useState<PowerFlowNode[]>([]);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const edgeLeaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<ReactFlowInstance<PowerFlowNode, PowerFlowEdge> | null>(null);

  const enterEdge = useCallback((id: string) => {
    if (edgeLeaveTimer.current) {
      clearTimeout(edgeLeaveTimer.current);
      edgeLeaveTimer.current = null;
    }
    setHoveredEdgeId(id);
  }, []);

  const leaveEdge = useCallback((id: string) => {
    if (edgeLeaveTimer.current) clearTimeout(edgeLeaveTimer.current);
    edgeLeaveTimer.current = setTimeout(() => {
      setHoveredEdgeId((current) => (current === id ? null : current));
    }, 120);
  }, []);

  useEffect(() => {
    return () => {
      if (edgeLeaveTimer.current) clearTimeout(edgeLeaveTimer.current);
    };
  }, []);

  useEffect(() => {
    const element = canvasRef.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    let lastWidth = element.clientWidth;
    let lastHeight = element.clientHeight;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (!box) return;
      const width = Math.round(box.width);
      const height = Math.round(box.height);
      const changed = width !== lastWidth || height !== lastHeight;
      lastWidth = width;
      lastHeight = height;
      if (!changed || width < 32 || height < 32) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        flowRef.current?.fitView({ padding: 0.16, duration: 0 });
      });
    });
    observer.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const dispatch = useCallback(
    (action: PowerAction) => {
      const next = transitionPower(exercise, state, action);
      if (action.type === "reset") {
        const cleared = removeStorage(storageKey);
        setStorageNotice(cleared ? "Progress reset in this browser." : "Storage unavailable; old progress could not be removed.");
        setCheckFeedback(null);
        setShuffleSeed(Math.floor(Math.random() * 0xffffffff));
        setCaseEval(null);
        setCanvasMessage("");
        setFlowLayout((current) =>
          current
            .filter((node) => node.id === REQUEST_NODE_ID || next.state.placed.includes(node.id as PowerOperationId))
            .map((node) => ({
              ...node,
              position: next.state.positions[node.id] ?? node.position,
            })),
        );
        setTrace(REQUEST_NODE_ID);
        requestAnimationFrame(() => {
          flowRef.current?.fitView({ padding: 0.16, duration: 0 });
        });
        return;
      }

      if (action.type === "check") {
        const result = checkPowerAnswer(exercise, state);
        setCheckFeedback({ kind: result.kind, message: result.message });
      } else if (action.type === "answer" || action.type === "connect" || action.type === "continue" || action.type === "place" || action.type === "unplace") {
        if (action.type !== "place") setCheckFeedback(null);
        if (action.type === "connect" || action.type === "continue" || action.type === "place" || action.type === "unplace") {
          setCaseEval(null);
          setCanvasMessage("");
        }
        if (action.type === "place" && !action.position) {
          requestAnimationFrame(() => {
            flowRef.current?.fitView({ padding: 0.16, duration: 150 });
          });
        }
        if (action.type === "connect" && action.selected !== null && !state.placed.includes(action.selected)) {
          requestAnimationFrame(() => {
            flowRef.current?.fitView({ padding: 0.16, duration: 150 });
          });
        }
      } else if (action.type === "layout" || action.type === "move") {
        setCanvasMessage(next.message);
        if (action.type === "layout") {
          setFlowLayout((current) =>
            current.map((node) => ({
              ...node,
              position: next.state.positions[node.id] ?? node.position,
            })),
          );
          requestAnimationFrame(() => {
            flowRef.current?.fitView({ padding: 0.16, duration: 0 });
          });
        }
      }

      if (!writeStorage(storageKey, encodePowerProgress(exercise, next.state))) {
        setStorageNotice("Storage unavailable. Progress will not be saved.");
      } else {
        setStorageNotice("");
      }
    },
    [exercise, state, storageKey],
  );

  const graph = useMemo(() => powerGraphFor(exercise, state), [exercise, state]);
  const generated = useMemo(() => generatePowerRule(graph), [graph]);
  const task = exercise.steps[state.lesson - 1];
  const shuffledChoices = useMemo(
    () => shuffleChoices(task.choices, `${exercise.id}:${task.id}:${shuffleSeed}`),
    [exercise.id, task.id, task.choices, shuffleSeed],
  );
  const progress = powerProgressFor(state);

  const activeFeedback: CheckFeedback | null =
    checkFeedback ??
    (state.checked ? { kind: "correct", message: checkPowerAnswer(exercise, state).message } : null);
  const isWrongAnswer = activeFeedback?.kind === "incorrect";
  const isPrerequisiteFeedback = activeFeedback?.kind === "prerequisite";

  const opNodes = exercise.graph.nodes;
  const requestNode = exercise.graph.request;

  const visibleGraphNodes = useMemo(
    () => graph.nodes.filter((node) => node.id === REQUEST_NODE_ID || state.placed.includes(node.id as PowerOperationId)),
    [graph.nodes, state.placed],
  );

  const reconcileLayout = useCallback(
    (current: PowerFlowNode[]): PowerFlowNode[] => {
      const byId = new Map(current.map((node) => [node.id, node]));
      return visibleGraphNodes.map((node) => {
        const existing = byId.get(node.id);
        const op = opNodes.find((entry) => entry.id === node.id);
        if (op) {
          const connected = state.selected === op.id;
          return {
            ...(existing ?? {
              id: node.id,
              type: "power" as const,
              position: node.position,
            }),
            id: node.id,
            type: "power" as const,
            selected: node.id === trace,
            deletable: true,
            ariaLabel: op.label,
            data: {
              kind: "power-op",
              spec: {
                title: op.label,
                symbol: op.symbol,
                symbolHref: op.symbolHref,
                summary: op.summary,
                accent: "execution",
                hasExecOut: true,
              },
              connected,
              selected: node.id === trace,
              ariaHandleLabel: `${op.label} request output`,
            },
          };
        }

        const connected = state.selected !== null;
        return {
          ...(existing ?? {
            id: node.id,
            type: "power" as const,
            position: node.position,
          }),
          id: node.id,
          type: "power" as const,
          selected: node.id === trace,
          deletable: false,
          ariaLabel: requestNode.title,
          data: {
            kind: "power-request",
            spec: {
              title: requestNode.title,
              symbol: requestNode.symbol,
              symbolHref: requestNode.symbolHref,
              summary: requestNode.summary,
              accent: "execution",
              hasExecIn: true,
            },
            connected,
            selected: node.id === trace,
            ariaHandleLabel: `${requestNode.title} input`,
          },
        };
      });
    },
    [visibleGraphNodes, opNodes, requestNode, state.selected, trace],
  );

  const nodes: PowerFlowNode[] = useMemo(() => reconcileLayout(flowLayout), [reconcileLayout, flowLayout]);

  const edges: PowerFlowEdge[] = graph.edges.map((edge) => ({
    ...edge,
    type: "removable",
    selected: edge.id === selectedEdgeId,
    className: cn(wiringStyles.executionEdge, (trace === edge.source || trace === edge.target) && wiringStyles.tracedEdge),
    animated: trace === edge.source || trace === edge.target,
    deletable: true,
    reconnectable: false,
    ariaLabel: "Power operation connection",
    data: {
      hovered: hoveredEdgeId === edge.id,
      onEnter: () => enterEdge(edge.id),
      onLeave: () => leaveEdge(edge.id),
      onRemove: () => {
        setHoveredEdgeId(null);
        setSelectedEdgeId(null);
        dispatch({ type: "connect", selected: null });
      },
    },
  }));

  function handleConnect(connection: Connection) {
    if (
      (POWER_OPERATION_IDS as readonly string[]).includes(connection.source) &&
      connection.sourceHandle === POWER_SOURCE_HANDLE &&
      connection.target === REQUEST_NODE_ID &&
      connection.targetHandle === POWER_TARGET_HANDLE
    ) {
      dispatch({ type: "connect", selected: connection.source as PowerOperationId });
    } else {
      setCanvasMessage("Connect a power operation output to the power request input.");
    }
  }

  const traceNodeLabel = (id: string) => opNodes.find((entry) => entry.id === id)?.label ?? requestNode.title;
  const traceCaption =
    trace === REQUEST_NODE_ID
      ? "The connected operation runs against the Entity's Request."
      : state.selected === trace
        ? `${traceNodeLabel(trace)} is wired into the power request.`
        : "This operation is not connected.";

  const workspacePanel = (
    <div className="flex min-h-full flex-col gap-s p-s text-foreground">
      {/* Toolbox + Interactive React Flow canvas */}
      <div className="flex flex-col gap-xs">
        <section
          aria-label="Node toolbox"
          className="grid gap-1.5 border border-line bg-background p-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-heading text-step--3 font-bold tracking-[0.06em] text-muted uppercase">
              Toolbox
            </span>
            <span className="text-step--3 text-muted">Drag onto canvas or tap to add / remove</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {opNodes.map((op) => {
              const placed = state.placed.includes(op.id);
              return (
                <button
                  key={op.id}
                  type="button"
                  draggable={!placed}
                  onDragStart={(event) => {
                    event.dataTransfer.setData("application/x-frontier-node", op.id);
                    event.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() => {
                    if (placed) {
                      dispatch({ type: "unplace", id: op.id });
                      if (trace === op.id) setTrace(REQUEST_NODE_ID);
                    } else {
                      dispatch({ type: "place", id: op.id });
                      setTrace(op.id);
                    }
                  }}
                  aria-pressed={placed}
                  className={cn(
                    "inline-flex items-center gap-2 border px-2.5 py-1.5 text-left transition-colors",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                    placed
                      ? "cursor-pointer border-socket-execution bg-card-secondary text-foreground"
                      : "cursor-grab border-control-line bg-card text-foreground hover:border-accent-text active:cursor-grabbing",
                  )}
                >
                  <span aria-hidden="true" className="size-2.5 flex-none rounded-full bg-socket-execution" />
                  <span className="grid leading-tight">
                    <span className="font-heading text-step--2 font-bold">{op.label}</span>
                    <span className="font-mono text-step--3 text-muted">{op.symbol}</span>
                  </span>
                  <span className="ml-1 font-heading text-step--3 font-bold text-muted uppercase">
                    {placed ? "×" : "+"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div
          ref={canvasRef}
          className={cn(
            "relative h-[clamp(18rem,44dvh,28rem)] flex-none min-w-0 border bg-background transition-colors",
            isDragOver ? "border-accent-text" : "border-control-line",
            wiringStyles.canvas,
          )}
          onDragOver={(event) => {
            if (!event.dataTransfer.types.includes("application/x-frontier-node")) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
            if (!isDragOver) setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(event) => {
            setIsDragOver(false);
            const nodeId = event.dataTransfer.getData("application/x-frontier-node");
            if (!(POWER_OPERATION_IDS as readonly string[]).includes(nodeId)) return;
            event.preventDefault();
            const rawPos = flowRef.current?.screenToFlowPosition({ x: event.clientX, y: event.clientY });
            const position = rawPos
              ? {
                  x: Math.max(-1800, Math.min(1800, Math.round(rawPos.x - 120))),
                  y: Math.max(-1800, Math.min(1800, Math.round(rawPos.y - 50))),
                }
              : undefined;
            dispatch({ type: "place", id: nodeId as PowerOperationId, position });
            setTrace(nodeId);
          }}
          onFocusCapture={(event) => {
            const id = (event.target as Element).closest(".react-flow__node")?.getAttribute("data-id");
            if (id) setTrace(id);
          }}
        >
          <div className="absolute inset-0">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              aria-label="Power grid control canvas"
              onInit={(instance) => {
                flowRef.current = instance;
              }}
              fitView
              fitViewOptions={{ padding: 0.16 }}
              minZoom={0.35}
              maxZoom={1.4}
              edgesReconnectable={false}
              deleteKeyCode={["Backspace", "Delete"]}
              onNodesChange={(changes) => {
                const moved: Array<{ id: string; position: { x: number; y: number } }> = [];
                for (const change of changes.getByType("remove")) {
                  if ((POWER_OPERATION_IDS as readonly string[]).includes(change.id)) {
                    dispatch({ type: "unplace", id: change.id as PowerOperationId });
                    if (trace === change.id) setTrace(REQUEST_NODE_ID);
                  } else {
                    changes.remove(change);
                  }
                }
                for (const change of changes.getByType("position")) {
                  if (change.dragging === false) {
                    const rawPos = change.position ?? nodes.find((n) => n.id === change.id)?.position;
                    if (rawPos && Number.isFinite(rawPos.x) && Number.isFinite(rawPos.y)) {
                      moved.push({
                        id: change.id,
                        position: {
                          x: Math.max(-1800, Math.min(1800, Math.round(rawPos.x))),
                          y: Math.max(-1800, Math.min(1800, Math.round(rawPos.y))),
                        },
                      });
                    }
                  }
                }
                setFlowLayout((current) => changes.applyTo(reconcileLayout(current)));
                for (const entry of moved) {
                  dispatch({ type: "move", id: entry.id, position: entry.position });
                }
              }}
              onEdgesChange={(changes) => {
                for (const change of changes) {
                  if (change.type === "select") {
                    setSelectedEdgeId((current) => (change.selected ? change.id : current === change.id ? null : current));
                  } else if (change.type === "remove") {
                    setHoveredEdgeId(null);
                    setSelectedEdgeId(null);
                    dispatch({ type: "connect", selected: null });
                  }
                }
              }}
              onEdgeMouseEnter={(_, edge) => enterEdge(edge.id)}
              onEdgeMouseLeave={(_, edge) => leaveEdge(edge.id)}
              onNodeClick={(_, node) => setTrace(node.id)}
              onNodeDragStart={(_, node) => setTrace(node.id)}
              onConnect={handleConnect}
              onConnectEnd={(_, connectionState) => {
                if (!connectionState.isValid) {
                  setCanvasMessage("Connect a power operation output to the power request input.");
                }
              }}
            >
              <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="var(--color-line)" />
              <Controls showInteractive={false} position="top-right" />
            </ReactFlow>
          </div>
        </div>

        {/* Keyboard-accessible wiring controls */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Wire a power operation to the request">
          {opNodes.map((op) => (
            <Button
              key={op.id}
              variant="secondary"
              size="xs"
              aria-pressed={state.selected === op.id}
              onClick={() => dispatch({ type: "connect", selected: op.id })}
            >
              Connect {op.label}
            </Button>
          ))}
          {state.selected !== null && (
            <Button variant="secondary" size="xs" onClick={() => dispatch({ type: "connect", selected: null })}>
              Disconnect
            </Button>
          )}
          <Button variant="secondary" size="xs" onClick={() => dispatch({ type: "layout" })}>
            Reset layout
          </Button>
        </div>
        {canvasMessage && (
          <p role="status" className="text-step--2 text-warning">
            {canvasMessage}
          </p>
        )}
      </div>

      {/* Generated Move with Shiki syntax highlighting */}
      <div className="grid gap-2xs border-t border-line pt-s">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Highlight node code">
          {[...opNodes.map((op) => [op.id, op.label] as const), [REQUEST_NODE_ID, requestNode.title] as const].map(
            ([id, label]) => (
              <Button
                key={id}
                variant="secondary"
                size="xs"
                aria-pressed={trace === id}
                aria-label={`Highlight ${label} code`}
                onClick={() => setTrace(id)}
              >
                {label}
              </Button>
            ),
          )}
        </div>
        <p className="text-step--2 text-muted">{traceCaption}</p>
        <SourcePreview
          generated={{
            lines: generated.lines,
            errors: generated.ok ? [] : generated.diagnostics.map((d) => d.message),
          }}
          selection={trace}
          heading="Generated Move"
          description={
            <>
              Targets{" "}
              <a
                href={GRID_LOAD_URL}
                {...EXTERNAL}
                className="inline-flex items-center gap-1 underline decoration-control-line underline-offset-2 hover:text-accent-text"
              >
                world-contracts/dev (e1eff82e)
                <Icon name="external" className="size-2.5" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              ; not compiled or deployed.
            </>
          }
          emptyMessage="Connect a power operation to generate Move."
          emptyHint="This request needs exactly one wired operation."
        />
      </div>
    </div>
  );

  return (
    <>
      <LessonWorkbench fallbackInline>{workspacePanel}</LessonWorkbench>

      <section aria-label="Exercise steps and questions" className="mt-s grid gap-s border-t border-line pt-m text-foreground">
        {/* Header & progress */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag>{exercise.text.eyebrow}</Tag>
            <span className="font-heading text-step--2 font-bold text-muted uppercase">
              {state.complete ? "Complete" : `Step ${progress.current} of ${exercise.steps.length}`}
            </span>
          </div>
          <Button variant="secondary" size="xs" onClick={() => dispatch({ type: "reset" })}>
            Reset progress
          </Button>
        </div>

        <div className="grid gap-2xs">
          <progress
            max={exercise.steps.length}
            value={progress.completed}
            aria-label="Completed steps"
            aria-valuetext={`${progress.completed} of ${exercise.steps.length} steps complete`}
            className="h-1.5 w-full appearance-none overflow-hidden bg-line [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-accent"
          />
          <ol className="flex flex-wrap gap-x-s gap-y-1 text-step--2 text-muted">
            {exercise.steps.map((step, index) => {
              const done = progress.completed > index;
              const active = !state.complete && state.lesson === index + 1;
              return (
                <li
                  key={step.id}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 font-heading",
                    active && "font-bold text-foreground",
                    done && "text-socket-execution",
                  )}
                >
                  <span aria-hidden="true">{done ? "✓" : index + 1}.</span>
                  {step.title}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Current step instruction */}
        <div className="grid gap-1">
          <h2 ref={stepHeadingRef} tabIndex={-1} className="font-heading text-step-0 font-bold outline-none">
            {state.complete ? exercise.text.recapTitle : task.title}
          </h2>
          <p className={cn("text-step--1", state.selected === task.rubric.selection ? "text-success" : "text-muted")}>
            {state.complete
              ? exercise.text.recap
              : state.selected === task.rubric.selection
                ? `✓ ${task.instruction}`
                : task.instruction}
          </p>
        </div>

        {/* Question card */}
        <Plate
          as="section"
          corners="tr-bl"
          cut="sm"
          fill="var(--color-background)"
          keyline="var(--color-control-line)"
          className="grid gap-xs p-s"
          aria-label="Step question"
        >
          {task.context && (
            <p className="border-l-2 border-accent-text bg-card px-s py-2 text-step--1 font-medium text-foreground">
              {task.context}
            </p>
          )}
          <fieldset className="grid gap-xs">
            <legend className="font-heading text-step-1 font-bold text-foreground">{task.question}</legend>
            <div className="mt-1 grid gap-2.5">
              {shuffledChoices.map((choice) => {
                const selected = state.answer === choice.id;
                const isCorrect = selected && state.checked;
                const isIncorrect = selected && isWrongAnswer;
                return (
                  <label
                    key={choice.id}
                    className={cn(
                      "group flex min-h-12 cursor-pointer items-start gap-3.5 border px-s py-xs text-step-0 leading-snug transition-colors",
                      "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-foreground",
                      isCorrect
                        ? "border-success bg-card-secondary font-medium text-foreground"
                        : isIncorrect
                          ? "border-danger bg-card-secondary font-medium text-foreground"
                          : selected
                            ? "border-accent-text bg-card-secondary font-medium text-foreground"
                            : "border-line bg-card text-foreground hover:border-control-line hover:bg-card-secondary/50",
                    )}
                  >
                    <input
                      type="radio"
                      name={`answer-${exercise.id}`}
                      value={choice.id}
                      checked={selected}
                      onChange={() => dispatch({ type: "answer", answer: choice.id })}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1 grid size-5 flex-none place-items-center rounded-full border-2 transition-colors",
                        isCorrect
                          ? "border-success bg-background forced-colors:border-[Highlight]"
                          : isIncorrect
                            ? "border-danger bg-background forced-colors:border-[Highlight]"
                            : selected
                              ? "border-accent-text bg-background forced-colors:border-[Highlight]"
                              : "border-control-line bg-background group-hover:border-foreground forced-colors:border-[ButtonText]",
                      )}
                    >
                      <span
                        className={cn(
                          "size-2.5 rounded-full transition-transform duration-150 motion-reduce:transition-none",
                          isCorrect
                            ? "scale-100 bg-success forced-colors:bg-[Highlight]"
                            : isIncorrect
                              ? "scale-100 bg-danger forced-colors:bg-[Highlight]"
                              : selected
                                ? "scale-100 bg-accent forced-colors:bg-[Highlight]"
                                : "scale-0 bg-transparent",
                        )}
                      />
                    </span>
                    <span className="grid min-w-0 flex-1 gap-1">
                      <span>{choice.label}</span>
                      {isCorrect && activeFeedback && (
                        <span
                          role="status"
                          aria-live="polite"
                          className="text-step--1 font-normal text-success forced-colors:text-[CanvasText]"
                        >
                          {activeFeedback.message}
                        </span>
                      )}
                      {isIncorrect && activeFeedback && (
                        <span
                          role="status"
                          aria-live="polite"
                          className="text-step--1 font-normal text-danger forced-colors:text-[CanvasText]"
                        >
                          {activeFeedback.message}
                        </span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              {!state.checked && (
                <Button variant="primary" size="sm" disabled={state.answer === null} onClick={() => dispatch({ type: "check" })}>
                  Check answer
                </Button>
              )}
              {state.checked && !state.complete && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    dispatch({ type: "continue" });
                    stepHeadingRef.current?.focus();
                  }}
                >
                  Continue
                </Button>
              )}
              {state.complete && (
                <Button variant="primary" size="sm" onClick={() => dispatch({ type: "reset" })}>
                  Practice again
                </Button>
              )}
            </div>
            <Tag>Learning simulation</Tag>
          </div>

          {isPrerequisiteFeedback && activeFeedback && (
            <p
              role="status"
              aria-live="polite"
              className="border-l-2 border-warning pl-3 text-step--1 text-foreground"
            >
              {activeFeedback.message}
            </p>
          )}
        </Plate>

        {/* Boundary cases */}
        {task.cases.length > 0 && (
          <section className="grid gap-2xs border border-line bg-background p-s" aria-labelledby={casesHeadingId}>
            <h3 id={casesHeadingId} className="font-heading text-step--1 font-bold">
              {exercise.text.caseHeading}
            </h3>
            <div className="flex flex-wrap gap-2">
              {task.cases.map((caseId) => {
                const entry = exercise.cases.find((c) => c.id === caseId);
                if (!entry) return null;
                return (
                  <Button
                    key={entry.id}
                    variant="secondary"
                    size="xs"
                    disabled={!generated.ok}
                    onClick={() => setCaseEval(evaluatePowerCase(exercise, state, entry.id))}
                  >
                    {entry.label}
                  </Button>
                );
              })}
            </div>
            {caseEval ? (
              <div
                role="status"
                className={cn(
                  "grid gap-1 border-l-2 pl-3 text-step--2",
                  caseEval.ok && caseEval.granted ? "border-success text-foreground" : "border-warning text-foreground",
                )}
              >
                {caseEval.ok && <span className="font-heading font-bold uppercase">{caseEval.outcomeLabel}</span>}
                <span className="text-muted">{caseEval.message}</span>
              </div>
            ) : (
              <p role="status" className="text-step--2 text-muted">
                {exercise.text.casePrompt}
              </p>
            )}
          </section>
        )}

        {/* Browser-local storage notice (only shown on reset or error) */}
        {(storageNotice || decoded.message) && (
          <p role="status" className="text-step--3 text-muted">
            {storageNotice || decoded.message}
          </p>
        )}
      </section>
    </>
  );
}
