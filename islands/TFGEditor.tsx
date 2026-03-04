import { useSignal } from "@preact/signals";
import { useEffect, useRef } from "preact/hooks";

type StepType = "text" | "image" | "mixed" | "code";

interface ImageData {
  src: string;
  caption: string;
}

interface Step {
  id: number;
  type: StepType;
  text: string;
  image: ImageData | null;
}

interface PersistedContent {
  heroTitle: string;
  heroDesc: string;
  metaAutor: string;
  metaTutor: string;
  metaAnio: string;
  steps: Step[];
  nextId?: number;
}

interface TFGEditorProps {
  editable?: boolean;
}

function K8sWheelSmall() {
  return (
    <svg width="22" height="22" viewBox="0 0 100 100" fill="none">
      <circle cx="50" cy="50" r="46" stroke="#326CE5" stroke-width="8" />
      <circle cx="50" cy="50" r="10" fill="#00D4FF" />
      <g stroke="#00D4FF" stroke-width="8">
        <line x1="50" y1="40" x2="50" y2="10" />
        <line x1="50" y1="60" x2="50" y2="90" />
        <line x1="37.3" y1="43.5" x2="11.5" y2="28.5" />
        <line x1="62.7" y1="56.5" x2="88.5" y2="71.5" />
        <line x1="37.3" y1="56.5" x2="11.5" y2="71.5" />
        <line x1="62.7" y1="43.5" x2="88.5" y2="28.5" />
      </g>
    </svg>
  );
}

const BADGE: Record<StepType, { cls: string; label: string }> = {
  text: { cls: "badge-text", label: "TEXTO" },
  image: { cls: "badge-image", label: "IMAGEN" },
  mixed: { cls: "badge-mixed", label: "TEXTO+IMG" },
  code: { cls: "badge-code", label: "YAML/CODE" },
};

function ImageBlock(
  { image, onLoad, onRemove, onCaptionChange }: {
    image: ImageData | null;
    onLoad: (src: string) => void;
    onRemove: () => void;
    onCaptionChange: (v: string) => void;
  },
) {
  const fileRef = useRef<HTMLInputElement>(null);
  const dragging = useSignal(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => onLoad(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  if (image) {
    return (
      <div>
        <div class="img-preview">
          <img src={image.src} alt="screenshot" />
          <div class="img-preview-overlay">
            <button
              type="button"
              class="icon-btn"
              style="background:rgba(6,11,22,0.8);border-color:rgba(50,108,229,0.4)"
              onClick={() => onRemove()}
              title="Cambiar imagen"
            >
              ↺
            </button>
            <button
              type="button"
              class="icon-btn delete"
              style="background:rgba(6,11,22,0.8)"
              onClick={() => onRemove()}
              title="Eliminar imagen"
            >
              ✕
            </button>
          </div>
        </div>
        <input
          class="img-caption-input"
          type="text"
          placeholder="Caption / descripción de la imagen (opcional)"
          value={image.caption}
          onInput={(e) => onCaptionChange((e.target as HTMLInputElement).value)}
        />
      </div>
    );
  }

  return (
    <div
      class={`img-drop-zone${dragging.value ? " drag-over" : ""}`}
      onClick={() => fileRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        dragging.value = true;
      }}
      onDragLeave={() => {
        dragging.value = false;
      }}
      onDrop={(e) => {
        e.preventDefault();
        dragging.value = false;
        const file = e.dataTransfer?.files[0];
        if (file) handleFile(file);
      }}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style="display:none"
        onChange={(e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) handleFile(file);
        }}
      />
      <div class="drop-icon">📁</div>
      <div class="drop-text">
        Arrastra una imagen o <span>haz clic para seleccionar</span>
      </div>
    </div>
  );
}

function StepCard(
  { step, index, total, editable, onChange, onMove, onDelete }: {
    step: Step;
    index: number;
    total: number;
    editable: boolean;
    onChange: (patch: Partial<Step>) => void;
    onMove: (dir: -1 | 1) => void;
    onDelete: () => void;
  },
) {
  const { cls, label } = BADGE[step.type];

  const content = (
    <>
      {(step.type === "text" || step.type === "mixed" ||
        step.type === "code") && (
        <textarea
          class="text-editor"
          style={step.type === "code"
            ? "font-family:'JetBrains Mono',monospace;font-size:0.82rem;color:#B388FF;min-height:160px"
            : ""}
          placeholder={step.type === "code"
            ? "# kubectl apply -f deployment.yaml\napiVersion: apps/v1\nkind: Deployment\n..."
            : "Escribe aquí la descripción de este paso del desarrollo..."}
          value={step.text}
          readOnly={!editable}
          onInput={editable
            ? (e) => onChange({ text: (e.target as HTMLTextAreaElement).value })
            : undefined}
        />
      )}

      {(step.type === "image" || step.type === "mixed") &&
        (editable
          ? (
            <ImageBlock
              image={step.image}
              onLoad={(src) =>
                onChange({
                  image: { src, caption: step.image?.caption ?? "" },
                })}
              onRemove={() => onChange({ image: null })}
              onCaptionChange={(caption) =>
                onChange({ image: { src: step.image!.src, caption } })}
            />
          )
          : step.image
          ? (
            <div>
              <div class="img-preview">
                <img
                  src={step.image.src}
                  alt={step.image.caption || "Imagen"}
                />
              </div>
              {step.image.caption && (
                <div class="img-caption-readonly">{step.image.caption}</div>
              )}
            </div>
          )
          : null)}
    </>
  );

  if (!editable) {
    return (
      <div class="step step-readonly">
        <div class="step-body step-body-readonly">{content}</div>
      </div>
    );
  }

  return (
    <div class="step">
      <div class="step-marker" />
      <div class="step-card">
        <div class="step-header">
          <div class="step-header-left">
            <span class="drag-handle">⠿</span>
            <span class={`step-type-badge ${cls}`}>{label}</span>
          </div>
          <div class="step-actions">
            <button
              type="button"
              class="icon-btn"
              disabled={index === 0}
              onClick={() => {
                onMove(-1);
              }}
              title="Subir"
            >
              ↑
            </button>
            <button
              type="button"
              class="icon-btn"
              disabled={index === total - 1}
              onClick={() => {
                onMove(1);
              }}
              title="Bajar"
            >
              ↓
            </button>
            <button
              type="button"
              class="icon-btn delete"
              onClick={() => {
                onDelete();
              }}
              title="Eliminar"
            >
              ✕
            </button>
          </div>
        </div>

        <div class="step-body">{content}</div>
      </div>
    </div>
  );
}

function AddModal(
  { onAdd, onClose }: { onAdd: (t: StepType) => void; onClose: () => void },
) {
  const types: { type: StepType; icon: string; name: string; desc: string }[] =
    [
      {
        type: "text",
        icon: "📝",
        name: "Texto",
        desc: "Explicación / descripción",
      },
      {
        type: "image",
        icon: "🖼️",
        name: "Imagen",
        desc: "Captura de pantalla",
      },
      {
        type: "mixed",
        icon: "⎈",
        name: "Texto + Imagen",
        desc: "Combo completo",
      },
      {
        type: "code",
        icon: "💻",
        name: "Código / YAML",
        desc: "Snippets de configuración",
      },
    ];

  return (
    <div
      class="modal-backdrop open"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div class="modal">
        <h3>Nuevo bloque</h3>
        <p>
          Elige el tipo de bloque que quieres añadir al flujo de desarrollo.
        </p>
        <div class="modal-types">
          {types.map((t) => (
            <div
              class="type-card"
              key={t.type}
              onClick={() => onAdd(t.type)}
            >
              <div class="type-icon">{t.icon}</div>
              <div class="type-name">{t.name}</div>
              <div class="type-desc">{t.desc}</div>
            </div>
          ))}
        </div>
        <button type="button" class="modal-cancel" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

export default function TFGEditor({ editable = false }: TFGEditorProps) {
  const steps = useSignal<Step[]>([]);
  const modalOpen = useSignal(false);
  const nextId = useSignal(1);

  const heroTitle = useSignal("KuberScan");
  const heroDesc = useSignal(
    "KuberScan es una herramienta de ciberseguridad para entornos Kubernetes que centraliza detección y respuesta ante amenazas.",
  );
  const metaAutor = useSignal("Autor: Sergio Martin de la Fuente");
  const metaTutor = useSignal("Tutor: Alberto Pozuelo Mozas");
  const metaAnio = useSignal("2025/2026");

  const addStep = (type: StepType) => {
    modalOpen.value = false;
    steps.value = [
      ...steps.value,
      {
        id: nextId.value++,
        type,
        text: "",
        image: null,
      },
    ];
  };

  const updateStep = (id: number, patch: Partial<Step>) => {
    steps.value = steps.value.map((s) => s.id === id ? { ...s, ...patch } : s);
  };

  const deleteStep = (id: number) => {
    steps.value = steps.value.filter((s) => s.id !== id);
  };

  const moveStep = (id: number, dir: -1 | 1) => {
    const arr = [...steps.value];
    const idx = arr.findIndex((s) => s.id === id);
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    steps.value = arr;
  };

  const dataLoaded = useRef(false);
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    const loadContent = async () => {
      try {
        const res = await fetch("/api/content");
        if (!res.ok) return;
        const data = await res.json() as PersistedContent;
        heroTitle.value = data.heroTitle ?? heroTitle.value;
        heroDesc.value = data.heroDesc ?? heroDesc.value;
        metaAutor.value = data.metaAutor ?? metaAutor.value;
        metaTutor.value = data.metaTutor ?? metaTutor.value;
        metaAnio.value = data.metaAnio ?? metaAnio.value;
        steps.value = Array.isArray(data.steps) ? data.steps : [];
        if (typeof data.nextId === "number" && Number.isFinite(data.nextId)) {
          nextId.value = Math.max(1, data.nextId);
        } else {
          const maxId = (Array.isArray(data.steps) ? data.steps : []).reduce(
            (max, step) => Math.max(max, step.id),
            0,
          );
          nextId.value = maxId + 1;
        }
      } catch (_err) {
      } finally {
        dataLoaded.current = true;
      }
    };
    loadContent();
  }, []);

  useEffect(() => {
    if (!editable || !dataLoaded.current) return;

    if (saveTimer.current !== null) clearTimeout(saveTimer.current);

    saveTimer.current = setTimeout(() => {
      const payload: PersistedContent = {
        heroTitle: heroTitle.value,
        heroDesc: heroDesc.value,
        metaAutor: metaAutor.value,
        metaTutor: metaTutor.value,
        metaAnio: metaAnio.value,
        steps: steps.value,
        nextId: nextId.value,
      };

      fetch("/api/content", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => {
      });
    }, 350) as unknown as number;

    return () => {
      if (saveTimer.current !== null) clearTimeout(saveTimer.current);
    };
  }, [
    editable,
    heroTitle.value,
    heroDesc.value,
    metaAutor.value,
    metaTutor.value,
    metaAnio.value,
    nextId.value,
    JSON.stringify(steps.value),
  ]);

  return (
    <>
      <section class="hero">
        <div class="hero-content">
          <div class="hero-badge">
            <span>◈</span> Trabajo de Fin de Grado — PoC
          </div>
          <h1>
            {editable
              ? (
                <span
                  contentEditable
                  onInput={(e) => {
                    heroTitle.value = (e.target as HTMLElement).innerText;
                  }}
                  style="outline:none;display:block"
                >
                  {heroTitle.value}
                </span>
              )
              : <span>{heroTitle.value}</span>}
          </h1>
          {editable
            ? (
              <p
                class="hero-sub"
                contentEditable
                onInput={(e) => {
                  heroDesc.value = (e.target as HTMLElement).innerText;
                }}
                style="outline:none"
              >
                {heroDesc.value}
              </p>
            )
            : <p class="hero-sub">{heroDesc.value}</p>}
          <div class="hero-meta">
            <div class="meta-chip">
              <span class="dot" />
              {editable
                ? (
                  <span
                    contentEditable
                    onInput={(e) => {
                      metaAutor.value = (e.target as HTMLElement).innerText;
                    }}
                    style="outline:none"
                  >
                    {metaAutor.value}
                  </span>
                )
                : <span>{metaAutor.value}</span>}
            </div>
            <div class="meta-chip">
              <span class="dot" />
              {editable
                ? (
                  <span
                    contentEditable
                    onInput={(e) => {
                      metaTutor.value = (e.target as HTMLElement).innerText;
                    }}
                    style="outline:none"
                  >
                    {metaTutor.value}
                  </span>
                )
                : <span>{metaTutor.value}</span>}
            </div>
            <div class="meta-chip">
              <span class="dot" />
              {editable
                ? (
                  <span
                    contentEditable
                    onInput={(e) => {
                      metaAnio.value = (e.target as HTMLElement).innerText;
                    }}
                    style="outline:none"
                  >
                    {metaAnio.value}
                  </span>
                )
                : <span>{metaAnio.value}</span>}
            </div>
          </div>
        </div>
        <div class="cluster-viz">
          <div class="cluster-ring" />
          <div class="cluster-ring" />
          <div class="cluster-ring" />
          <div class="node-dot" style="top:4px;left:calc(50% - 5px)" />
          <div class="node-dot" style="bottom:4px;left:calc(50% - 5px)" />
          <div class="node-dot" style="left:4px;top:calc(50% - 5px)" />
          <div class="node-dot" style="right:4px;top:calc(50% - 5px)" />
          <div class="cluster-center">
            <K8sWheelSmall />
          </div>
        </div>
      </section>

      {editable && (
        <div class="toolbar">
          <span class="toolbar-label">deploy →</span>
          <button
            type="button"
            class="btn btn-primary"
            onClick={() => (modalOpen.value = true)}
          >
            ＋ Nuevo bloque
          </button>
        </div>
      )}

      <div class="timeline">
        {steps.value.length === 0
          ? (
            <div class="empty-state">
              <div class="big-icon">⎈</div>
              <p>
                No hay bloques desplegados aún.<br />
                {editable
                  ? "Añade el primer paso de tu flujo de desarrollo."
                  : "No hay contenido disponible todavía."}
              </p>
            </div>
          )
          : steps.value.map((step, i) => (
            <StepCard
              key={step.id}
              step={step}
              index={i}
              total={steps.value.length}
              editable={editable}
              onChange={(patch) => updateStep(step.id, patch)}
              onMove={(dir) => moveStep(step.id, dir)}
              onDelete={() => deleteStep(step.id)}
            />
          ))}
      </div>

      {editable && modalOpen.value && (
        <AddModal
          onAdd={addStep}
          onClose={() => (modalOpen.value = false)}
        />
      )}
    </>
  );
}
