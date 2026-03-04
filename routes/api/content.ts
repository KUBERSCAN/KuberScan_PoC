import { Handlers } from "$fresh/server.ts";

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
  nextId: number;
}

const CONTENT_PATH = new URL("../../content.json", import.meta.url);
const EDIT_COOKIE_FLAG = "editor_auth=1";

const DEFAULT_CONTENT: PersistedContent = {
  heroTitle: "KuberScan",
  heroDesc:
    "KuberScan es una herramienta de ciberseguridad para entornos Kubernetes que centraliza deteccion y respuesta ante amenazas.",
  metaAutor: "Autor: Sergio Martin de la Fuente",
  metaTutor: "Tutor: Alberto Pozuelo Mozas",
  metaAnio: "2025/2026",
  steps: [],
  nextId: 1,
};

function isEditorAuthorized(req: Request): boolean {
  const cookie = req.headers.get("cookie") ?? "";
  return cookie.includes(EDIT_COOKIE_FLAG);
}

async function readContent(): Promise<PersistedContent> {
  try {
    const raw = await Deno.readTextFile(CONTENT_PATH);
    const data = JSON.parse(raw) as Partial<PersistedContent>;
    return {
      ...DEFAULT_CONTENT,
      ...data,
      steps: Array.isArray(data.steps) ? data.steps : [],
      nextId: typeof data.nextId === "number" && Number.isFinite(data.nextId)
        ? Math.max(1, data.nextId)
        : 1,
    };
  } catch {
    await Deno.writeTextFile(
      CONTENT_PATH,
      JSON.stringify(DEFAULT_CONTENT, null, 2),
    );
    return DEFAULT_CONTENT;
  }
}

async function writeContent(data: PersistedContent): Promise<void> {
  await Deno.writeTextFile(CONTENT_PATH, JSON.stringify(data, null, 2));
}

export const handler: Handlers = {
  async GET() {
    const content = await readContent();
    return Response.json(content);
  },

  async PUT(req) {
    const secret = Deno.env.get("EDITOR_SECRET_KEY");

    if (!secret) {
      return new Response("EDITOR_SECRET_KEY no configurada", { status: 500 });
    }

    if (!isEditorAuthorized(req)) {
      return new Response("Forbidden", { status: 403 });
    }

    try {
      const body = await req.json() as Partial<PersistedContent>;
      const sanitized: PersistedContent = {
        heroTitle: typeof body.heroTitle === "string"
          ? body.heroTitle
          : DEFAULT_CONTENT.heroTitle,
        heroDesc: typeof body.heroDesc === "string"
          ? body.heroDesc
          : DEFAULT_CONTENT.heroDesc,
        metaAutor: typeof body.metaAutor === "string"
          ? body.metaAutor
          : DEFAULT_CONTENT.metaAutor,
        metaTutor: typeof body.metaTutor === "string"
          ? body.metaTutor
          : DEFAULT_CONTENT.metaTutor,
        metaAnio: typeof body.metaAnio === "string"
          ? body.metaAnio
          : DEFAULT_CONTENT.metaAnio,
        steps: Array.isArray(body.steps) ? body.steps as Step[] : [],
        nextId: typeof body.nextId === "number" && Number.isFinite(body.nextId)
          ? Math.max(1, body.nextId)
          : 1,
      };

      await writeContent(sanitized);
      return Response.json({ ok: true });
    } catch {
      return new Response("Invalid JSON payload", { status: 400 });
    }
  },
};
