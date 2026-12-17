// Rótulos de la pantalla de cuenta / facturación en los cinco idiomas.
type Pack = {
  renews: string;
  license: string;
  billingTitle: string;
  billingBody: string;
  portal: string;
  mor: string;
};

const es: Pack = {
  renews: "RENUEVA / VENCE",
  license: "LICENCIA",
  billingTitle: "FACTURACIÓN Y CANCELACIÓN",
  billingBody: "Tu suscripción la gestiona Freemius como comerciante registrado. Desde su portal podés cancelar, cambiar la tarjeta y descargar tus facturas. Si cancelás, mantenés el acceso hasta el final del período pagado.",
  portal: "Abrir portal de facturación",
  mor: "Freemius · merchant of record",
};

const en: Pack = {
  renews: "RENEWS / EXPIRES",
  license: "LICENSE",
  billingTitle: "BILLING & CANCELLATION",
  billingBody: "Your subscription is managed by Freemius as merchant of record. From their portal you can cancel, change your card and download your invoices. If you cancel, you keep access until the end of the paid period.",
  portal: "Open billing portal",
  mor: "Freemius · merchant of record",
};

const pt: Pack = {
  renews: "RENOVA / VENCE",
  license: "LICENÇA",
  billingTitle: "FATURAMENTO E CANCELAMENTO",
  billingBody: "Sua assinatura é gerenciada pela Freemius como comerciante registrado. No portal deles você pode cancelar, trocar o cartão e baixar suas faturas. Se cancelar, mantém o acesso até o fim do período pago.",
  portal: "Abrir portal de faturamento",
  mor: "Freemius · merchant of record",
};

const ja: Pack = {
  renews: "更新 / 期限",
  license: "ライセンス",
  billingTitle: "請求とキャンセル",
  billingBody: "サブスクリプションは登記商户である Freemius が管理します。同社のポータルから解約、カード変更、請求書のダウンロードが可能です。解約後もお支払い済みの期間終了まではご利用いただけます。",
  portal: "請求ポータルを開く",
  mor: "Freemius · 登記商户",
};

const zh: Pack = {
  renews: "续费 / 到期",
  license: "许可证",
  billingTitle: "账单与取消",
  billingBody: "你的订阅由 Freemius 作为登记商户管理。在其门户中可以取消订阅、更换银行卡并下载发票。取消后，已付费周期结束前仍可继续使用。",
  portal: "打开账单门户",
  mor: "Freemius · 登记商户",
};

const PACKS: Record<string, Pack> = { es, en, pt, ja, zh };
export function billingDict(locale: string): Pack {
  return PACKS[(locale || 'es').split('-')[0]] ?? es;
}
