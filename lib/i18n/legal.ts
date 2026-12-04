type Flat = Record<string, string>;
function nest(flat: Flat) {
  const o: any = {};
  for (const [k, v] of Object.entries(flat)) {
    const p = k.split('.');
    let c = o;
    for (const x of p.slice(0, -1)) c = c[x] ??= {};
    c[p[p.length - 1]] = v;
  }
  return o;
}

const esR: Flat = {
  nav: 'Reembolsos', eyebrow: 'Política de reembolsos', title: '7 días de garantía, sin preguntas.',
  lead: 'Si Clipedia Plus no es para vos, te devolvemos el 100% de lo que pagaste. No pedimos motivos, no aplicamos cargos y no ponemos condiciones.',
  how_title: 'Cómo pedirlo',
  how_1: 'Escribinos a soporte@clipedia.net o pedilo desde tu página de cuenta.',
  how_2: 'Procesamos el reembolso al mismo método con el que pagaste.',
  how_3: 'El dinero suele acreditarse en 5 a 10 días hábiles según tu banco.',
  window_title: 'Qué cubre',
  window_body: 'Cualquier compra de Clipedia Plus dentro de los 7 días posteriores al cobro, incluidas las renovaciones. Si una renovación te llegó y no la querés, también la reembolsamos dentro de esos 7 días.',
  cancel_title: 'Cancelar no es lo mismo que reembolsar',
  cancel_body: 'Podés cancelar tu suscripción cuando quieras desde tu cuenta: dejás de pagar al final del período vigente y mantenés el acceso hasta entonces. La garantía de 7 días es adicional y opcional.',
  operator_title: 'Quién opera Clipedia',
  operator_body: '{operator}, operador de {brand}, con domicilio en {country}. Los pagos los procesa Paddle.com como comerciante registrado.',
};
const esA: Flat = {
  eyebrow: 'Tu cuenta', title: 'Suscripción y facturación',
  subtitle: 'Acá ves qué plan tenés, cuándo es el próximo cobro y podés cancelar cuando quieras.',
  signin: 'Iniciá sesión para ver tu suscripción.',
  nosub_title: 'Plan Free', nosub_body: 'No tenés una suscripción activa. Cuando actives Clipedia Plus vas a ver acá el detalle y la opción de cancelar.', nosub_cta: 'Ver los planes',
  loading: 'Cargando tu cuenta…',
  col_plan: 'Plan', col_status: 'Estado', col_next: 'Próximo cobro', col_started: 'Activa desde', col_price: 'Precio',
  'plan.mensual': 'Plus Mensual', 'plan.anual': 'Plus Anual',
  'status.active': 'Activa', 'status.trialing': 'En prueba', 'status.past_due': 'Pago pendiente', 'status.paused': 'Pausada', 'status.canceled': 'Cancelada',
  scheduled: 'Se cancela el {date}. Mantenés el acceso hasta esa fecha.',
  cancel_title: 'Cancelar suscripción',
  cancel_body: 'Al cancelar no se te vuelve a cobrar y mantenés el acceso hasta el final del período que ya pagaste. Tus proyectos siguen guardados en tu navegador.',
  cancel_btn: 'Cancelar suscripción', cancel_confirm: 'Sí, cancelar mi suscripción', cancel_back: 'Volver', cancel_working: 'Procesando…',
  cancel_done: 'Listo: tu suscripción queda programada para cancelarse al final del período.',
  cancel_error: 'No pudimos cancelar ahora. Escribinos a soporte@clipedia.net y lo resolvemos.',
  maintain_btn: 'Mantener suscripción', maintain_done: 'Tu suscripción sigue activa.', maintain_error: 'No pudimos reactivarla ahora.',
  'legal.terms': 'Términos y condiciones',
};

const enR: Flat = {
  nav: 'Refunds', eyebrow: 'Refund policy', title: '7-day guarantee, no questions asked.',
  lead: 'If Clipedia Plus is not for you, we refund 100% of what you paid. We do not ask for reasons, we do not apply fees, and there are no conditions.',
  how_title: 'How to request it',
  how_1: 'Email soporte@clipedia.net or request it from your account page.',
  how_2: 'We refund to the same payment method you used.',
  how_3: 'Money usually lands in 5 to 10 business days depending on your bank.',
  window_title: 'What it covers',
  window_body: 'Any Clipedia Plus purchase within 7 days of the charge, including renewals. If a renewal arrives and you do not want it, we refund it within those 7 days too.',
  cancel_title: 'Canceling is not the same as refunding',
  cancel_body: 'You can cancel your subscription at any time from your account: you stop paying at the end of the current period and keep access until then. The 7-day guarantee is additional and optional.',
  operator_title: 'Who operates Clipedia',
  operator_body: '{operator}, operator of {brand}, based in {country}. Payments are processed by Paddle.com as merchant of record.',
};
const enA: Flat = {
  eyebrow: 'Your account', title: 'Subscription & billing',
  subtitle: 'See your plan, your next charge date, and cancel whenever you like.',
  signin: 'Sign in to view your subscription.',
  nosub_title: 'Free plan', nosub_body: 'You have no active subscription. Once you activate Clipedia Plus you will see the details and the cancel option here.', nosub_cta: 'View plans',
  loading: 'Loading your account…',
  col_plan: 'Plan', col_status: 'Status', col_next: 'Next charge', col_started: 'Active since', col_price: 'Price',
  'plan.mensual': 'Plus Monthly', 'plan.anual': 'Plus Annual',
  'status.active': 'Active', 'status.trialing': 'Trialing', 'status.past_due': 'Payment pending', 'status.paused': 'Paused', 'status.canceled': 'Canceled',
  scheduled: 'Cancels on {date}. You keep access until then.',
  cancel_title: 'Cancel subscription',
  cancel_body: 'Canceling stops future charges and you keep access until the end of the period you already paid for. Your projects stay saved in your browser.',
  cancel_btn: 'Cancel subscription', cancel_confirm: 'Yes, cancel my subscription', cancel_back: 'Back', cancel_working: 'Processing…',
  cancel_done: 'Done: your subscription is scheduled to cancel at the end of the period.',
  cancel_error: 'We could not cancel right now. Email soporte@clipedia.net and we will sort it out.',
  maintain_btn: 'Keep subscription', maintain_done: 'Your subscription is active again.', maintain_error: 'We could not reactivate it now.',
  'legal.terms': 'Terms and conditions',
};

const ptR: Flat = {
  nav: 'Reembolsos', eyebrow: 'Política de reembolsos', title: 'Garantia de 7 dias, sem perguntas.',
  lead: 'Se o Clipedia Plus não é para você, devolvemos 100% do que você pagou. Não pedimos motivos, não aplicamos taxas e não impomos condições.',
  how_title: 'Como pedir',
  how_1: 'Escreva para soporte@clipedia.net ou peça pela sua página de conta.',
  how_2: 'Reembolsamos no mesmo método de pagamento usado.',
  how_3: 'O dinheiro costuma cair em 5 a 10 dias úteis, conforme seu banco.',
  window_title: 'O que cobre',
  window_body: 'Qualquer compra do Clipedia Plus dentro de 7 dias após a cobrança, incluindo renovações. Se uma renovação chegar e você não quiser, também reembolsamos dentro desses 7 dias.',
  cancel_title: 'Cancelar não é o mesmo que reembolsar',
  cancel_body: 'Você pode cancelar sua assinatura a qualquer momento na sua conta: para de pagar no fim do período vigente e mantém o acesso até lá. A garantia de 7 dias é adicional e opcional.',
  operator_title: 'Quem opera o Clipedia',
  operator_body: '{operator}, operador de {brand}, com domicílio em {country}. Os pagamentos são processados pela Paddle.com como merchant of record.',
};
const ptA: Flat = {
  eyebrow: 'Sua conta', title: 'Assinatura e cobrança',
  subtitle: 'Veja seu plano, a data do próximo cobrança e cancele quando quiser.',
  signin: 'Entre para ver sua assinatura.',
  nosub_title: 'Plano Free', nosub_body: 'Você não tem assinatura ativa. Quando ativar o Clipedia Plus, verá aqui o detalhe e a opção de cancelar.', nosub_cta: 'Ver planos',
  loading: 'Carregando sua conta…',
  col_plan: 'Plano', col_status: 'Status', col_next: 'Próxima cobrança', col_started: 'Ativa desde', col_price: 'Preço',
  'plan.mensual': 'Plus Mensal', 'plan.anual': 'Plus Anual',
  'status.active': 'Ativa', 'status.trialing': 'Em teste', 'status.past_due': 'Pagamento pendente', 'status.paused': 'Pausada', 'status.canceled': 'Cancelada',
  scheduled: 'Será cancelada em {date}. Você mantém o acesso até essa data.',
  cancel_title: 'Cancelar assinatura',
  cancel_body: 'Ao cancelar, não haverá novas cobranças e você mantém o acesso até o fim do período já pago. Seus projetos continuam salvos no seu navegador.',
  cancel_btn: 'Cancelar assinatura', cancel_confirm: 'Sim, cancelar minha assinatura', cancel_back: 'Voltar', cancel_working: 'Processando…',
  cancel_done: 'Pronto: sua assinatura fica programada para cancelar no fim do período.',
  cancel_error: 'Não conseguimos cancelar agora. Escreva para soporte@clipedia.net e resolvemos.',
  maintain_btn: 'Manter assinatura', maintain_done: 'Sua assinatura continua ativa.', maintain_error: 'Não conseguimos reativar agora.',
  'legal.terms': 'Termos e condições',
};

const jaR: Flat = {
  nav: '返金', eyebrow: '返金ポリシー', title: '7 日間保証・理由は一切お聞きしません。',
  lead: 'Clipedia Plus が合わなければ、お支払い金額の 100% を返金します。理由の確認も、手数料も、条件もありません。',
  how_title: '申請方法',
  how_1: 'soporte@clipedia.net へメールするか、アカウントページから申請してください。',
  how_2: 'ご利用いただいた決済手段と同じ方法で返金します。',
  how_3: '銀行により通常 5〜10 営業日で入金されます。',
  window_title: '対象範囲',
  window_body: '請求日から 7 日以内の Clipedia Plus のすべての購入（更新を含む）。更新が不要な場合も、その請求から 7 日以内であれば返金します。',
  cancel_title: 'キャンセルと返金は別です',
  cancel_body: 'サブスクリプションはいつでもアカウントからキャンセルできます。当期の終わりまでアクセスは続き、その後の請求は止まります。7 日保証はそれとは別に任意でご利用いただけます。',
  operator_title: '運営',
  operator_body: '{country} を拠点とする {operator} が {brand} を運営します。決済は Paddle.com が Merchant of Record として処理します。',
};
const jaA: Flat = {
  eyebrow: 'アカウント', title: 'サブスクリプションと請求',
  subtitle: '現在のプラン、次回請求日、キャンセルはこちらで確認できます。',
  signin: 'サブスクリプションを見るにはログインしてください。',
  nosub_title: 'Free プラン', nosub_body: '有効なサブスクリプションはありません。Clipedia Plus を有効にすると、詳細とキャンセルオプションがここに表示されます。', nosub_cta: 'プランを見る',
  loading: 'アカウントを読み込み中…',
  col_plan: 'プラン', col_status: 'ステータス', col_next: '次回請求', col_started: '開始日', col_price: '価格',
  'plan.mensual': 'Plus 月額', 'plan.anual': 'Plus 年額',
  'status.active': '有効', 'status.trialing': 'トライアル', 'status.past_due': '支払い待ち', 'status.paused': '一時停止', 'status.canceled': 'キャンセル済み',
  scheduled: '{date} にキャンセルされます。それまでアクセスは続きます。',
  cancel_title: 'サブスクリプションをキャンセル',
  cancel_body: 'キャンセルすると以降の請求は止まり、支払い済み期間の終わりまでアクセスできます。プロジェクトはブラウザに保存されたままです。',
  cancel_btn: 'キャンセルする', cancel_confirm: 'はい、キャンセルします', cancel_back: '戻る', cancel_working: '処理中…',
  cancel_done: '完了：期間末でのキャンセルが予約されました。',
  cancel_error: '現在キャンセルできません。soporte@clipedia.net までご連絡ください。',
  maintain_btn: 'サブスクリプションを維持', maintain_done: 'サブスクリプションは有効です。', maintain_error: '現在再有効化できません。',
  'legal.terms': '利用規約',
};

export const LEGAL_DICTS = {
  es: { refunds: nest(esR), account: nest(esA) },
  en: { refunds: nest(enR), account: nest(enA) },
  pt: { refunds: nest(ptR), account: nest(ptA) },
  ja: { refunds: nest(jaR), account: nest(jaA) },
};