// Multi-provider Mail AI Automation (Gmail + Outlook)
import { useState } from "react";

const PROVIDER_META = {
  gmail: {
    label: "Gmail",
    color: "#EA4335",
    logo: "G",
    api: "Gmail API (Google)",
    auth: "OAuth 2.0 — Google Cloud",
    trigger: "Google Pub/Sub push notifications",
    webhook: "Google Cloud Pub/Sub topic",
    sdk: "google-api-python-client",
    scope: "gmail.readonly, gmail.modify, gmail.send",
    rateLimit: "250 quota units / usuario / segundo",
    steps: [
      "Crear proyecto en Google Cloud Console",
      "Habilitar Gmail API en APIs & Services",
      "Configurar OAuth 2.0 y descargar credentials.json",
      "Usar scope gmail.modify para leer, etiquetar y responder",
      "Activar Pub/Sub para recibir notificaciones en tiempo real",
    ],
  },
  outlook: {
    label: "Outlook",
    color: "#0078D4",
    logo: "O",
    api: "Microsoft Graph API",
    auth: "OAuth 2.0 — Azure AD (Microsoft Entra)",
    trigger: "Graph Subscriptions (webhooks) o polling /me/messages",
    webhook: "Endpoint HTTPS público con notificationUrl",
    sdk: "msgraph-sdk-python / msal",
    scope: "Mail.Read, Mail.ReadWrite, Mail.Send",
    rateLimit: "10,000 req / 10 min por aplicación",
    steps: [
      "Registrar app en portal.azure.com (Azure Active Directory)",
      "Agregar permisos API: Mail.Read, Mail.ReadWrite, Mail.Send",
      "Generar client_id y client_secret en Certificados y secretos",
      "Autenticar con MSAL (Microsoft Authentication Library)",
      "Crear Graph Subscription a /me/mailFolders/Inbox/messages",
    ],
  },
};

const COLORS = {
  bg: "#0D0F14",
  surface: "#151820",
  card: "#1C2030",
  border: "#252A3A",
  accent: "#4F8EF7",
  accentGlow: "#4F8EF740",
  green: "#2ECC7A",
  orange: "#F59E0B",
  red: "#EF4444",
  purple: "#A78BFA",
  text: "#E8ECF4",
  muted: "#6B7694",
  dim: "#3A4060",
};

// Provider selector component
function ProviderSelector({ active, onChange }) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {Object.entries(PROVIDER_META).map(([key, p]) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            background: active === key ? p.color + "22" : COLORS.card,
            color: active === key ? p.color : COLORS.muted,
            border: `1.5px solid ${active === key ? p.color : COLORS.border}`,
            borderRadius: 9, padding: "7px 16px",
            fontSize: 13, fontWeight: 700, cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          <span style={{
            width: 20, height: 20, borderRadius: 5,
            background: active === key ? p.color : COLORS.dim,
            color: "#fff", fontSize: 11, fontWeight: 900,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>{p.logo}</span>
          {p.label}
        </button>
      ))}
    </div>
  );
}

// API comparison panel
function ApiSetupTab({ provider }) {
  const p = PROVIDER_META[provider];
  const other = provider === "gmail" ? PROVIDER_META.outlook : PROVIDER_META.gmail;

  const rows = [
    { label: "API oficial", val: p.api, other: other.api },
    { label: "Autenticación", val: p.auth, other: other.auth },
    { label: "Trigger real-time", val: p.trigger, other: other.trigger },
    { label: "Webhook / Push", val: p.webhook, other: other.webhook },
    { label: "SDK Python", val: p.sdk, other: other.sdk },
    { label: "Permisos", val: p.scope, other: other.scope },
    { label: "Rate limit", val: p.rateLimit, other: other.rateLimit },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ background: COLORS.card, borderRadius: 12, padding: 16, border: `1px solid ${p.color}33` }}>
        <div style={{ color: p.color, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 14, textTransform: "uppercase" }}>
          {p.label} vs {other.label} — diferencias técnicas
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr>
                <th style={{ color: COLORS.muted, textAlign: "left", padding: "6px 10px", borderBottom: `1px solid ${COLORS.border}`, width: "20%" }}>Campo</th>
                <th style={{ color: p.color, textAlign: "left", padding: "6px 10px", borderBottom: `1px solid ${COLORS.border}` }}>{p.label} ✓ activo</th>
                <th style={{ color: other.color, textAlign: "left", padding: "6px 10px", borderBottom: `1px solid ${COLORS.border}` }}>{other.label}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? COLORS.surface + "88" : "transparent" }}>
                  <td style={{ color: COLORS.muted, padding: "8px 10px", verticalAlign: "top" }}>{r.label}</td>
                  <td style={{ color: COLORS.text, padding: "8px 10px", verticalAlign: "top" }}>{r.val}</td>
                  <td style={{ color: COLORS.muted, padding: "8px 10px", verticalAlign: "top" }}>{r.other}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ background: COLORS.card, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}` }}>
        <div style={{ color: p.color, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 12, textTransform: "uppercase" }}>
          Pasos de configuración — {p.label}
        </div>
        {p.steps.map((s, i) => (
          <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, alignItems: "flex-start" }}>
            <span style={{
              background: p.color + "22", color: p.color, borderRadius: 6,
              width: 22, height: 22, display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0,
            }}>{i + 1}</span>
            <span style={{ color: COLORS.text, fontSize: 13, lineHeight: 1.5 }}>{s}</span>
          </div>
        ))}
      </div>

      <div style={{ background: COLORS.card, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.green}33` }}>
        <div style={{ color: COLORS.green, fontSize: 12, fontWeight: 700, marginBottom: 10 }}>
          🔄 Patrón para soportar ambos sin duplicar lógica
        </div>
        <div style={{ color: COLORS.text, fontSize: 13, lineHeight: 1.7, marginBottom: 12 }}>
          Crea una clase abstracta <code style={{ background: COLORS.surface, borderRadius: 4, padding: "1px 6px", color: COLORS.accent }}>MailProvider</code> con métodos comunes.
          Implementa un adaptador por proveedor. El motor de IA y las acciones no cambian — solo el conector de entrada/salida.
        </div>
        <div style={{ padding: "12px 14px", background: COLORS.surface, borderRadius: 8, fontFamily: "monospace", fontSize: 12, color: COLORS.muted, lineHeight: 1.8 }}>
          <span style={{ color: COLORS.purple }}>class</span> <span style={{ color: COLORS.accent }}>MailProvider</span>:<br/>
          {"  "}<span style={{ color: COLORS.purple }}>def</span> <span style={{ color: COLORS.green }}>fetch_new</span>(self) → list[Email]: ...<br/>
          {"  "}<span style={{ color: COLORS.purple }}>def</span> <span style={{ color: COLORS.green }}>reply</span>(self, id, body): ...<br/>
          {"  "}<span style={{ color: COLORS.purple }}>def</span> <span style={{ color: COLORS.green }}>label</span>(self, id, tag): ...<br/>
          <br/>
          <span style={{ color: COLORS.purple }}>class</span> <span style={{ color: "#EA4335" }}>GmailProvider</span>(<span style={{ color: COLORS.accent }}>MailProvider</span>): ...<br/>
          <span style={{ color: COLORS.purple }}>class</span> <span style={{ color: "#0078D4" }}>OutlookProvider</span>(<span style={{ color: COLORS.accent }}>MailProvider</span>): ...<br/>
          <br/>
          <span style={{ color: COLORS.muted }}># La IA y acciones son idénticas para ambos:</span><br/>
          provider = <span style={{ color: COLORS.green }}>GmailProvider</span>()  <span style={{ color: COLORS.muted }}># o OutlookProvider()</span><br/>
          emails = provider.<span style={{ color: COLORS.green }}>fetch_new</span>()<br/>
          result = ai_engine.<span style={{ color: COLORS.green }}>analyze</span>(emails)
        </div>
      </div>
    </div>
  );
}

const SAMPLE_EMAILS = [
  {
    id: 1,
    from: "carlos.mendoza@empresa.com",
    subject: "Necesitamos la cotización antes del viernes",
    preview: "Estimados, les escribimos para solicitar la cotización del proyecto de automatización...",
    time: "09:14",
    category: "Cliente",
    priority: "Alta",
    deadline: "Viernes",
    actions: ["Crear tarea", "Respuesta sugerida", "Etiquetar"],
    status: "procesado",
    summary: "Solicitud urgente de cotización para proyecto de automatización. Fecha límite: viernes.",
    suggestedReply: "Gracias por su mensaje. Enviaremos la cotización antes del viernes sin falta.",
    intent: "Solicitud de cotización",
  },
  {
    id: 2,
    from: "noreply@newsletter.com",
    subject: "¡Oferta exclusiva solo por hoy!",
    preview: "No te pierdas nuestra mega promoción...",
    time: "08:47",
    category: "Spam",
    priority: "Ninguna",
    deadline: null,
    actions: ["Mover a spam", "Eliminar"],
    status: "procesado",
    summary: "Correo publicitario no solicitado. Sin valor operativo.",
    suggestedReply: null,
    intent: "Marketing no solicitado",
  },
  {
    id: 3,
    from: "soporte@proveedor.io",
    subject: "Re: Ticket #4821 - Error en integración API",
    preview: "Hemos identificado el problema en su ticket. El fallo se debe a...",
    time: "08:22",
    category: "Soporte",
    priority: "Media",
    deadline: null,
    actions: ["Asignar técnico", "Actualizar ticket", "Etiquetar"],
    status: "procesado",
    summary: "Respuesta a ticket abierto sobre error de integración API. Proveedor ya identificó el fallo.",
    suggestedReply: "Gracias por la respuesta. Revisaremos la solución propuesta y les confirmaremos.",
    intent: "Respuesta técnica a soporte",
  },
  {
    id: 4,
    from: "facturacion@cliente-grande.pe",
    subject: "Factura #2024-089 adjunta - Vencimiento 15/06",
    preview: "Adjuntamos la factura correspondiente al servicio de...",
    time: "07:55",
    category: "Facturación",
    priority: "Alta",
    deadline: "15 Junio",
    actions: ["Registrar factura", "Crear recordatorio", "Archivar"],
    status: "procesado",
    summary: "Factura recibida con fecha de vencimiento 15 de junio. Requiere registro contable.",
    suggestedReply: null,
    intent: "Envío de factura",
  },
  {
    id: 5,
    from: "ana.torres@interno.com",
    subject: "Seguimiento: Reunión del lunes pendiente de confirmar",
    preview: "Hola, quería hacer seguimiento sobre la reunión que quedamos en agendar...",
    time: "07:30",
    category: "Seguimiento",
    priority: "Media",
    deadline: "Lunes",
    actions: ["Agendar reunión", "Respuesta sugerida"],
    status: "procesado",
    summary: "Solicitud interna para confirmar reunión. Requiere respuesta y agendamiento.",
    suggestedReply: "Hola Ana, confirmamos la reunión para el lunes. Te envío la invitación al calendario.",
    intent: "Seguimiento de agenda",
  },
];

const CATEGORY_META = {
  Cliente: { color: COLORS.accent, icon: "👤" },
  Spam: { color: COLORS.red, icon: "🚫" },
  Soporte: { color: COLORS.purple, icon: "🔧" },
  Facturación: { color: COLORS.orange, icon: "💰" },
  Seguimiento: { color: COLORS.green, icon: "🔁" },
  Urgente: { color: COLORS.red, icon: "🚨" },
};

const PRIORITY_COLOR = {
  Alta: COLORS.red,
  Media: COLORS.orange,
  Baja: COLORS.green,
  Ninguna: COLORS.muted,
};

function Badge({ label, color, small }) {
  return (
    <span style={{
      background: color + "22",
      color: color,
      border: `1px solid ${color}44`,
      borderRadius: 6,
      padding: small ? "2px 8px" : "3px 10px",
      fontSize: small ? 11 : 12,
      fontWeight: 600,
      letterSpacing: 0.3,
    }}>{label}</span>
  );
}

function FlowStep({ number, title, desc, icon, active }) {
  return (
    <div style={{
      display: "flex",
      gap: 14,
      alignItems: "flex-start",
      padding: "14px 16px",
      borderRadius: 10,
      background: active ? COLORS.accentGlow : "transparent",
      border: `1px solid ${active ? COLORS.accent + "55" : COLORS.border}`,
      transition: "all 0.2s",
    }}>
      <div style={{
        width: 36,
        height: 36,
        borderRadius: 8,
        background: active ? COLORS.accent : COLORS.dim,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 16,
        flexShrink: 0,
      }}>{icon}</div>
      <div>
        <div style={{ color: COLORS.text, fontWeight: 600, fontSize: 13 }}>{title}</div>
        <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 2 }}>{desc}</div>
      </div>
    </div>
  );
}

function EmailRow({ email, selected, onClick }) {
  const cat = CATEGORY_META[email.category] || { color: COLORS.muted, icon: "📧" };
  return (
    <div onClick={onClick} style={{
      padding: "12px 16px",
      borderRadius: 10,
      background: selected ? COLORS.accentGlow : COLORS.card,
      border: `1px solid ${selected ? COLORS.accent + "55" : COLORS.border}`,
      cursor: "pointer",
      transition: "all 0.15s",
      marginBottom: 8,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 14 }}>{cat.icon}</span>
          <span style={{ color: COLORS.muted, fontSize: 12, fontFamily: "monospace" }}>{email.from}</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <Badge label={email.category} color={cat.color} small />
          <span style={{ color: COLORS.muted, fontSize: 11 }}>{email.time}</span>
        </div>
      </div>
      <div style={{ color: COLORS.text, fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{email.subject}</div>
      <div style={{ color: COLORS.muted, fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{email.preview}</div>
    </div>
  );
}

function AIPanel({ email }) {
  if (!email) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: COLORS.muted, fontSize: 14 }}>
      Selecciona un correo para ver el análisis IA
    </div>
  );

  const cat = CATEGORY_META[email.category] || { color: COLORS.muted, icon: "📧" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ background: COLORS.card, borderRadius: 10, padding: 16, border: `1px solid ${COLORS.border}` }}>
        <div style={{ color: COLORS.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 10, textTransform: "uppercase" }}>Análisis IA</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <Badge label={`Prioridad: ${email.priority}`} color={PRIORITY_COLOR[email.priority] || COLORS.muted} />
          <Badge label={email.category} color={cat.color} />
          {email.deadline && <Badge label={`⏰ ${email.deadline}`} color={COLORS.orange} />}
        </div>
        <div style={{ color: COLORS.muted, fontSize: 11, marginBottom: 4 }}>Intención detectada</div>
        <div style={{ color: COLORS.text, fontSize: 13, marginBottom: 12 }}>{email.intent}</div>
        <div style={{ color: COLORS.muted, fontSize: 11, marginBottom: 4 }}>Resumen automático</div>
        <div style={{ color: COLORS.text, fontSize: 13, lineHeight: 1.5, padding: "10px 12px", background: COLORS.surface, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>{email.summary}</div>
      </div>

      {email.suggestedReply && (
        <div style={{ background: COLORS.card, borderRadius: 10, padding: 16, border: `1px solid ${COLORS.accent}33` }}>
          <div style={{ color: COLORS.accent, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 10, textTransform: "uppercase" }}>Respuesta sugerida</div>
          <div style={{ color: COLORS.text, fontSize: 13, lineHeight: 1.6, padding: "10px 12px", background: COLORS.accentGlow, borderRadius: 8, border: `1px solid ${COLORS.accent}33`, marginBottom: 10 }}>
            "{email.suggestedReply}"
          </div>
          <button style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 7, padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            ✉️ Enviar respuesta
          </button>
        </div>
      )}

      <div style={{ background: COLORS.card, borderRadius: 10, padding: 16, border: `1px solid ${COLORS.border}` }}>
        <div style={{ color: COLORS.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 10, textTransform: "uppercase" }}>Acciones ejecutadas</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {email.actions.map((a, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: COLORS.green, fontSize: 12 }}>✓</span>
              <span style={{ color: COLORS.text, fontSize: 13 }}>{a}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, icon }) {
  return (
    <div style={{ background: COLORS.card, borderRadius: 10, padding: "14px 16px", border: `1px solid ${COLORS.border}`, flex: 1 }}>
      <div style={{ fontSize: 20, marginBottom: 6 }}>{icon}</div>
      <div style={{ color: color, fontSize: 22, fontWeight: 700 }}>{value}</div>
      <div style={{ color: COLORS.muted, fontSize: 12, marginTop: 2 }}>{label}</div>
    </div>
  );
}

const TABS = ["Bandeja", "Flujo", "API Setup", "Tecnologías"];

export default function App() {
  const [tab, setTab] = useState("Bandeja");
  const [selected, setSelected] = useState(null);
  const [provider, setProvider] = useState("gmail");
  const p = PROVIDER_META[provider];

  const stats = [
    { label: "Procesados hoy", value: "24", color: COLORS.accent, icon: "📬" },
    { label: "Alta prioridad", value: "3", color: COLORS.red, icon: "🚨" },
    { label: "Respuestas enviadas", value: "7", color: COLORS.green, icon: "✅" },
    { label: "Spam filtrado", value: "11", color: COLORS.muted, icon: "🚫" },
  ];

  const flowSteps = [
    { icon: "📩", title: `Correo entra a ${p.label}`, desc: p.trigger },
    { icon: "🔍", title: "Extracción de datos", desc: "Remitente, asunto, cuerpo, adjuntos" },
    { icon: "🤖", title: "Análisis con IA (Claude)", desc: "Clasifica intención, prioridad, fechas y contexto" },
    { icon: "🏷️", title: "Clasificación automática", desc: "Urgente / Cliente / Facturación / Soporte / Spam" },
    { icon: "⚡", title: "Ejecución de acciones", desc: provider === "gmail" ? "Etiquetas Gmail, Tasks, respuestas" : "Categorías Outlook, To Do de Microsoft, respuestas" },
    { icon: "📲", title: "Notificación", desc: "WhatsApp, Telegram, Slack o resumen diario" },
  ];

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", color: COLORS.text, fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif", padding: "24px 20px" }}>
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 22 }}>🤖</span>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: COLORS.text }}>Mail AI Automation</h1>
              <span style={{ background: COLORS.green + "22", color: COLORS.green, border: `1px solid ${COLORS.green}44`, borderRadius: 6, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>ACTIVO</span>
            </div>
            <ProviderSelector active={provider} onChange={(v) => { setProvider(v); setSelected(null); }} />
          </div>
          <p style={{ margin: 0, color: COLORS.muted, fontSize: 13 }}>
            Revisión automática con IA — conectado a <span style={{ color: p.color, fontWeight: 600 }}>{p.label}</span> vía <span style={{ color: COLORS.text }}>{p.api}</span>
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 10, marginBottom: 22, flexWrap: "wrap" }}>
          {stats.map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 18 }}>
          {TABS.map(t => (
            <button key={t} onClick={() => { setTab(t); setSelected(null); }} style={{
              background: tab === t ? COLORS.accent : COLORS.card,
              color: tab === t ? "#fff" : COLORS.muted,
              border: `1px solid ${tab === t ? COLORS.accent : COLORS.border}`,
              borderRadius: 8,
              padding: "7px 18px",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}>{t}</button>
          ))}
        </div>

        {/* Tab: Bandeja */}
        {tab === "Bandeja" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <div style={{ color: COLORS.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 10, textTransform: "uppercase" }}>Correos procesados — {p.label}</div>
              {SAMPLE_EMAILS.map(e => (
                <EmailRow key={e.id} email={e} selected={selected?.id === e.id} onClick={() => setSelected(e)} />
              ))}
            </div>
            <div>
              <div style={{ color: COLORS.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 10, textTransform: "uppercase" }}>Análisis IA</div>
              <div style={{ background: COLORS.surface, borderRadius: 12, padding: 16, border: `1px solid ${COLORS.border}`, minHeight: 300 }}>
                <AIPanel email={selected} />
              </div>
            </div>
          </div>
        )}

        {/* Tab: Flujo */}
        {tab === "Flujo" && (
          <div style={{ maxWidth: 560 }}>
            <div style={{ color: COLORS.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 14, textTransform: "uppercase" }}>Pipeline — {p.label}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {flowSteps.map((s, i) => (
                <div key={i}>
                  <FlowStep {...s} active={i === 2} />
                  {i < flowSteps.length - 1 && (
                    <div style={{ color: COLORS.dim, textAlign: "center", fontSize: 16, lineHeight: "20px" }}>↓</div>
                  )}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 20, padding: 16, background: COLORS.card, borderRadius: 10, border: `1px solid ${p.color}33` }}>
              <div style={{ color: p.color, fontSize: 12, fontWeight: 700, marginBottom: 8 }}>💡 Ejemplo real procesado — {p.label}</div>
              <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 8 }}>Entrada: <span style={{ color: COLORS.text }}>"Necesitamos la cotización antes del viernes."</span></div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {["Prioridad: Alta", "Fecha límite: Viernes", "Acción: Crear tarea", "Respuesta: enviada automáticamente"].map((r, i) => (
                  <div key={i} style={{ color: COLORS.green, fontSize: 12 }}>✓ {r}</div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab: API Setup */}
        {tab === "API Setup" && <ApiSetupTab provider={provider} />}

        {/* Tab: Tecnologías */}
        {tab === "Tecnologías" && (
          <div>
            <div style={{ color: COLORS.muted, fontSize: 11, fontWeight: 700, letterSpacing: 1.5, marginBottom: 14, textTransform: "uppercase" }}>Stack recomendado — {p.label}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { name: provider === "gmail" ? "Gmail API" : "Microsoft Graph API", desc: provider === "gmail" ? "Lectura, etiquetado y respuesta vía Google" : "API unificada Microsoft para correo, calendario y tareas", color: p.color, tag: "Core" },
                { name: provider === "gmail" ? "Google Pub/Sub" : "Graph Webhooks", desc: "Notificaciones en tiempo real cuando llega un correo nuevo", color: COLORS.orange, tag: "Trigger" },
                { name: provider === "gmail" ? "google-auth-oauthlib" : "msal (Python)", desc: "Librería oficial para el flujo OAuth 2.0 de autenticación", color: COLORS.purple, tag: "Auth" },
                { name: "Claude API", desc: "Clasificación, resumen, detección de intención y redacción de respuestas", color: COLORS.purple, tag: "IA" },
                { name: "n8n", desc: "Orquestador visual: conecta Gmail u Outlook, Claude y notificaciones", color: COLORS.green, tag: "Orquestador" },
                { name: "Python", desc: "Backend con adaptadores separados por proveedor — misma lógica IA", color: COLORS.accent, tag: "Backend" },
              ].map(t => (
                <div key={t.name} style={{ background: COLORS.card, borderRadius: 10, padding: "14px 16px", border: `1px solid ${COLORS.border}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                    <div style={{ color: COLORS.text, fontWeight: 700, fontSize: 14 }}>{t.name}</div>
                    <Badge label={t.tag} color={t.color} small />
                  </div>
                  <div style={{ color: COLORS.muted, fontSize: 12, lineHeight: 1.5 }}>{t.desc}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: 16, background: COLORS.card, borderRadius: 10, border: `1px solid ${COLORS.green}33` }}>
              <div style={{ color: COLORS.green, fontSize: 12, fontWeight: 700, marginBottom: 8 }}>🚀 Soportar Gmail y Outlook simultáneamente</div>
              <div style={{ color: COLORS.text, fontSize: 13, lineHeight: 1.6 }}>
                <strong>Python + Claude API</strong> para el núcleo de IA, con adaptadores separados para <span style={{ color: "#EA4335" }}>Gmail API</span> y <span style={{ color: "#0078D4" }}>Microsoft Graph API</span>. <strong>n8n</strong> soporta ambos conectores nativamente. Cambias el proveedor de entrada — la lógica de clasificación y acciones no se toca.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
