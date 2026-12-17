// Traducción de documentos legales al chino, cláusula por cláusula.
// Conserva la estructura exacta del documento español: mismos títulos, mismo
// orden, mismas listas. Lo que no está en la tabla queda en español y se registra.
type Clause = { t: string; body?: string; listTitle?: string; list?: string[]; after?: string };
type Doc = { eyebrow: string; title: string; intro?: string; summaryTitle?: string; summary?: string[]; clauses: Clause[]; updated: string };

export const LEGAL_ES_ZH: Record<string, string> = {
  "Términos y Condiciones": "条款与条件",
  "Términos y condiciones": "条款与条件",
  "Política de Privacidad": "隐私政策",
  "Política de privacidad": "隐私政策",
  "Política de reembolsos": "退款政策",
  "Política de Reembolsos": "退款政策",
  "En resumen": "摘要",
  "Resumen": "摘要",
  "Lo esencial": "要点",
  "Quién opera Clipedia": "谁在运营 Clipedia",
  "Qué cubre": "涵盖范围",
  "Cómo pedirlo": "如何申请",
  "Qué incluye cada plan": "各套餐包含什么",
  "Cancelación": "取消",
  "Reembolsos": "退款",
  "Responsabilidad": "责任",
  "Licencia de contenido": "内容许可",
  "Uso comercial y monetización": "商业使用与变现",
  "Tus archivos": "你的文件",
  "Datos que recolectamos": "我们收集的数据",
  "Cómo usamos los datos": "我们如何使用数据",
  "Cookies": "Cookie",
  "Terceros": "第三方",
  "Tus derechos": "你的权利",
  "Contacto": "联系方式",
  "Cambios en esta política": "本政策的变更",
  "Cambios en estos términos": "本条款的变更",
  "Privacidad": "隐私政策",
  "Términos": "条款与条件",
  "Tu cuenta": "你的账号",
  "Cuenta": "账号",
  "Clips con IA": "AI 片段",
  "IA": "AI"
};
export const LEGAL_LABELS_ZH: Record<string, string> = {
  "privacy": "隐私政策",
  "terms": "条款与条件",
  "refunds": "退款政策",
  "account": "你的账号",
  "accountFooter": "你的账号",
  "ai": "AI 片段",
  "contact": "soporte@clipedia.net"
};

const MESES: Record<string, number> = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12 };

const misses = new Set<string>();
export function legalPendientes(): string[] { return Array.from(misses).sort(); }

function fecha(s: string): string {
  return s.replace(/(\d{1,2})\s+de\s+([a-záéíóúñ]+)\s+de\s+(\d{4})/gi, (m, d, mes, y) => {
    const n = MESES[String(mes).toLowerCase()];
    return n ? y + '年' + n + '月' + Number(d) + '日' : m;
  });
}

function tr(s: string): string {
  const hit = LEGAL_ES_ZH[s] ?? LEGAL_ES_ZH[s.trim()];
  if (hit !== undefined) return hit;
  const conFecha = fecha(s);
  if (conFecha !== s) return conFecha;
  if (/[a-zA-ZáéíóúñÁÉÍÓÚÑ]{3,}/.test(s) && !/[\u3400-\u9FFF]/.test(s)) misses.add(s);
  return s;
}

export function translateLegal(doc: Doc): Doc {
  const clause = (c: Clause): Clause => ({
    t: tr(c.t),
    ...(c.body !== undefined ? { body: c.body.split('\n\n').map(tr).join('\n\n') } : {}),
    ...(c.listTitle !== undefined ? { listTitle: tr(c.listTitle) } : {}),
    ...(c.list !== undefined ? { list: c.list.map(tr) } : {}),
    ...(c.after !== undefined ? { after: tr(c.after) } : {}),
  });
  return {
    eyebrow: tr(doc.eyebrow),
    title: tr(doc.title),
    ...(doc.intro !== undefined ? { intro: tr(doc.intro) } : {}),
    ...(doc.summaryTitle !== undefined ? { summaryTitle: tr(doc.summaryTitle) } : {}),
    ...(doc.summary !== undefined ? { summary: doc.summary.map(tr) } : {}),
    clauses: doc.clauses.map(clause),
    updated: tr(doc.updated),
  };
}
