import type { LegalDoc } from '@/components/LegalRich';
import { translateLegal, LEGAL_LABELS_ZH } from './legal-zh';
import { PRIVACY_ZH, PRIVACY_LABELS_ZH } from './privacy-zh';

const es: LegalDoc = {
  eyebrow: 'Documento legal', title: 'Política de Privacidad',
  intro: `Esta política describe qué datos recolecta Clipedia, para qué los usa y qué derechos tenés. La premisa central es simple: **tus archivos nunca salen de tu navegador**.`,
  updated: 'Última actualización: 4 de diciembre de 2026.',
  clauses: [
    { t: 'Quiénes somos', body: `Clipedia se opera desde Uruguay. Esta política explica qué datos recolectamos, para qué los usamos y qué derechos tenés sobre ellos. Si tenés dudas sobre el tratamiento de tus datos, escribinos a {contact}.` },
    { t: 'Tus archivos nunca salen de tu navegador', body: `El procesamiento de video, audio e imágenes de Clipedia (conversión, edición, export, autoguardado, proxies, filmstrips, subtítulos por Whisper) ocurre **íntegramente en tu dispositivo** mediante WebAssembly. Ningún archivo multimedia tuyo se sube a nuestros servidores ni pasa por ningún proveedor tercero.\n\nEl autoguardado de proyectos y los proxies de edición viven en el {indexeddb} local de tu navegador. Si borrás los datos del navegador o cambiás de dispositivo, ese material se pierde y no podemos recuperarlo.` },
    { t: 'Datos que recolectamos', body: `Recolectamos únicamente los datos necesarios para operar el servicio:`, list: [
      `**Cuenta:** email, contraseña hasheada y UUID de usuario (almacenados por Supabase).`,
      `**Suscripción:** ID de licencia en Freemius, ID de plan y de precio, plan (mensual o anual), estado y período vigente.`,
      `**Uso:** contador diario de descargas y exports por usuario (para aplicar los límites del plan Free).`,
      `**Perfil:** nombre opcional y avatar (si los cargás). El avatar se reduce localmente antes de subirse.`,
    ], after: `No recolectamos datos de navegación cruzada, ni identificadores de publicidad, ni historial de lo que editás (eso vive en tu navegador).` },
    { t: 'Proveedores que procesan datos en nuestro nombre', body: `Para operar el servicio usamos proveedores que reciben los datos mínimos necesarios:`, list: [
      `**Supabase** — autenticación, base de datos y almacenamiento del avatar. Opera dentro de la Unión Europea. Política de privacidad: {supabase}.`,
      `**Freemius, Inc.** — comerciante registrado (merchant of record) para cobros, facturación, impuestos y reembolsos. Freemius recolecta los datos de pago necesarios para la transacción; nosotros no vemos ni almacenamos números de tarjeta. Se comparten con Freemius datos como nombre, email, detalles de facturación e información de la transacción, para procesar pagos, gestionar suscripciones y licencias, y dar soporte de facturación. Política: {paddle}.`,
      `**Cloudflare** — DNS, CDN y proxy de protección, y almacenamiento (R2) de la biblioteca pública de efectos de sonido (1004 MP3 de uso común, no datos de usuarios).`,
      `**Vercel** — hosting de la aplicación.`,
    ], after: `Ninguno de estos proveedores recibe tus archivos de video, audio o imagen: esos nunca salen de tu navegador (ver cláusula 2).` },
    { t: 'Cookies y almacenamiento local', body: `Usamos cookies y almacenamiento del navegador con fines estrictamente funcionales:`, list: [
      `**Sesión de autenticación** — para mantener tu login entre visitas.`,
      `**Idioma preferido** — para recordar en qué idioma querés la interfaz.`,
      `**Preferencias del editor** (proxies activados/desactivados) — en {localstorage}.`,
      `**Proyectos en curso y proxies de edición** — en {indexeddb}, solo en tu dispositivo.`,
    ], after: `No usamos cookies de terceros para publicidad ni rastreo de comportamiento.` },
    { t: 'Para qué usamos tus datos', list: [
      `Proveer el servicio: autenticarte, aplicar los límites del plan Free y desbloquear Plus cuando corresponde.`,
      `Enviarte correos de cuenta: confirmación de registro, restablecimiento de contraseña, cambios en tu suscripción y avisos de seguridad.`,
      `Responder a tus consultas en {contact}.`,
      `Cumplir obligaciones legales y fiscales (Freemius emite las facturas y liquida los impuestos correspondientes a cada país).`,
      `Detectar y prevenir abuso (descargas masivas sistemáticas para revender, fraude de reembolso, ataques al servicio).`,
    ] },
    { t: 'Retención', body: `Conservamos tus datos de cuenta y suscripción mientras tu cuenta esté activa y por el tiempo necesario para cumplir obligaciones legales. Cuando cancelás la suscripción mantenemos el acceso hasta el final del período pagado; al cerrar la cuenta de manera definitiva, los datos personales se eliminan salvo los que debamos conservar por ley (por ejemplo, registros fiscales de transacciones).` },
    { t: 'Tus derechos', body: `Podés ejercer en cualquier momento los derechos de:`, list: [
      `**Acceso** — pedinos qué datos tenemos sobre vos.`,
      `**Rectificación** — corregir datos inexactos (email, nombre, avatar).`,
      `**Supresión** — eliminar tu cuenta y los datos asociados.`,
      `**Portabilidad** — recibir tus datos en un formato estructurado.`,
      `**Oposición** — oponerte a tratamientos específicos cuando aplique.`,
    ], after: `Para ejercer cualquiera de estos derechos escribinos a {contact}. También podés cerrar tu cuenta desde la interfaz o contactar directamente a Freemius para temas relacionados con pagos y facturación.` },
    { t: 'Transferencias internacionales', body: `Clipedia se opera desde Uruguay, pero Supabase y Vercel pueden almacenar datos en la Unión Europea y Cloudflare en su red global. Los proveedores aplican mecanismos de transferencia adecuados (cláusulas contractuales tipo de la UE, certificación de cumplimiento) y limitan el tratamiento a lo estrictamente necesario para prestar el servicio. Freemius procesa pagos a nivel global como merchant of record conforme a las normas de cada jurisdicción.` },
    { t: 'Seguridad', body: `Las contraseñas se almacenan hasheadas por Supabase (nunca en texto plano). La comunicación con el sitio va cifrada por HTTPS. El secreto del webhook de Freemius se verifica con HMAC-SHA256 y comparación timing-safe. Los archivos del usuario no atraviesan nuestros servidores (ver cláusula 2), lo que reduce drásticamente la superficie de exposición.` },
    { t: 'Menores de edad', body: `Clipedia no está dirigido a menores de 13 años. Los planes pagos requieren ser mayor de edad o contar con autorización de un tutor. Si detectamos que un menor ha creado una cuenta sin la autorización correspondiente, la eliminaremos.` },
    { t: 'Cambios a esta política', body: `Podemos actualizar esta política; lo anunciaremos en esta página con nueva fecha de versión y, para cambios sustanciales que afecten a cuentas activas, por correo al email de la cuenta. El uso continuado del servicio después del cambio implica aceptación de la nueva versión.` },
    { t: 'Contacto', body: `Para consultas sobre esta política y el tratamiento de tus datos:`, list: [
      `Privacidad y soporte general: {contact}`,
      `Facturación y reembolsos: a través del {account} o contactando a Freemius como comerciante registrado.`,
    ] },
  ],
};

const en: LegalDoc = {
  eyebrow: 'Legal document', title: 'Privacy Policy',
  intro: `This policy describes what data Clipedia collects, what we use it for, and what rights you have. The central premise is simple: **your files never leave your browser**.`,
  updated: 'Last updated: December 4, 2026.',
  clauses: [
    { t: 'Who we are', body: `Clipedia is operated from Uruguay. This policy explains what data we collect, what we use it for, and what rights you have over it. If you have questions about the processing of your data, write to us at {contact}.` },
    { t: 'Your files never leave your browser', body: `All Clipedia video, audio and image processing (conversion, editing, export, autosave, proxies, filmstrips, Whisper subtitles) happens **entirely on your device** via WebAssembly. No media file of yours is uploaded to our servers or passes through any third-party provider.\n\nProject autosave and editing proxies live in your browser's local {indexeddb}. If you clear browser data or change device, that material is lost and we cannot recover it.` },
    { t: 'Data we collect', body: `We collect only the data necessary to operate the service:`, list: [
      `**Account:** email, hashed password and user UUID (stored by Supabase).`,
      `**Subscription:** Freemius license ID, plan and pricing ID, plan (monthly or yearly), status and current period.`,
      `**Usage:** daily counter of downloads and exports per user (to apply Free plan limits).`,
      `**Profile:** optional name and avatar (if you upload them). The avatar is downscaled locally before upload.`,
    ], after: `We do not collect cross-site browsing data, advertising identifiers, or history of what you edit (that lives in your browser).` },
    { t: 'Providers that process data on our behalf', body: `To operate the service we use providers that receive the minimum necessary data:`, list: [
      `**Supabase** — authentication, database and avatar storage. Operates within the European Union. Privacy policy: {supabase}.`,
      `**Freemius, Inc.** — merchant of record for charges, invoicing, taxes and refunds. Freemius collects the payment data needed for the transaction; we never see or store card numbers. Personal data such as your name, email address, billing details, and transaction information is collected by or shared with Freemius to process payments, manage subscriptions and licenses, and provide billing support. Policy: {paddle}.`,
      `**Cloudflare** — DNS, CDN and protection proxy, and storage (R2) of the public sound-effects library (1004 commonly-used MP3s, no user data).`,
      `**Vercel** — application hosting.`,
    ], after: `None of these providers receives your video, audio or image files: those never leave your browser (see clause 2).` },
    { t: 'Cookies and local storage', body: `We use cookies and browser storage for strictly functional purposes:`, list: [
      `**Authentication session** — to keep you logged in between visits.`,
      `**Preferred language** — to remember which language you want the interface in.`,
      `**Editor preferences** (proxies on/off) — in {localstorage}.`,
      `**Ongoing projects and editing proxies** — in {indexeddb}, only on your device.`,
    ], after: `We do not use third-party cookies for advertising or behavior tracking.` },
    { t: 'What we use your data for', list: [
      `Providing the service: authenticating you, applying Free plan limits and unlocking Plus when applicable.`,
      `Sending account emails: signup confirmation, password reset, subscription changes and security notices.`,
      `Answering your queries at {contact}.`,
      `Meeting legal and tax obligations (Freemius issues invoices and settles the taxes due in each country).`,
      `Detecting and preventing abuse (systematic mass downloads for resale, refund fraud, attacks on the service).`,
    ] },
    { t: 'Retention', body: `We keep your account and subscription data while your account is active and for as long as necessary to meet legal obligations. When you cancel the subscription you keep access until the end of the paid period; when the account is permanently closed, personal data is deleted except what we must retain by law (for example, transaction tax records).` },
    { t: 'Your rights', body: `You may exercise the following rights at any time:`, list: [
      `**Access** — ask us what data we hold about you.`,
      `**Rectification** — correct inaccurate data (email, name, avatar).`,
      `**Erasure** — delete your account and associated data.`,
      `**Portability** — receive your data in a structured format.`,
      `**Objection** — object to specific processing where applicable.`,
    ], after: `To exercise any of these rights write to us at {contact}. You can also close your account from the interface, or contact Freemius directly for payment and invoicing matters.` },
    { t: 'International transfers', body: `Clipedia is operated from Uruguay, but Supabase and Vercel may store data in the European Union and Cloudflare in its global network. Providers apply adequate transfer mechanisms (EU standard contractual clauses, compliance certifications) and limit processing to what is strictly necessary to provide the service. Freemius processes payments globally as merchant of record under each jurisdiction's rules.` },
    { t: 'Security', body: `Passwords are stored hashed by Supabase (never in plain text). Communication with the site is encrypted over HTTPS. The Freemius webhook secret is verified with HMAC-SHA256 and timing-safe comparison. User files never traverse our servers (see clause 2), which drastically reduces the exposure surface.` },
    { t: 'Minors', body: `Clipedia is not directed at children under 13. Paid plans require being of legal age or having guardian authorization. If we detect that a minor has created an account without the corresponding authorization, we will delete it.` },
    { t: 'Changes to this policy', body: `We may update this policy; we will announce it on this page with a new version date and, for material changes affecting active accounts, by email to the account email. Continued use of the service after the change implies acceptance of the new version.` },
    { t: 'Contact', body: `For queries about this policy and the processing of your data:`, list: [
      `Privacy and general support: {contact}`,
      `Billing and refunds: through your {account} or by contacting Freemius as merchant of record.`,
    ] },
  ],
};

const pt: LegalDoc = {
  eyebrow: 'Documento legal', title: 'Política de Privacidade',
  intro: `Esta política descreve quais dados o Clipedia coleta, para que os usa e quais direitos você tem. A premissa central é simples: **seus arquivos nunca saem do seu navegador**.`,
  updated: 'Última atualização: 4 de dezembro de 2026.',
  clauses: [
    { t: 'Quem somos', body: `O Clipedia é operado a partir do Uruguai. Esta política explica quais dados coletamos, para que os usamos e quais direitos você tem sobre eles. Se tiver dúvidas sobre o tratamento dos seus dados, escreva para {contact}.` },
    { t: 'Seus arquivos nunca saem do seu navegador', body: `Todo o processamento de vídeo, áudio e imagens do Clipedia (conversão, edição, export, autossave, proxies, filmstrips, legendas por Whisper) acontece **integralmente no seu dispositivo** via WebAssembly. Nenhum arquivo seu de mídia é enviado aos nossos servidores nem passa por qualquer provedor terceiro.\n\nO autossave de projetos e os proxies de edição vivem no {indexeddb} local do seu navegador. Se você limpar os dados do navegador ou trocar de dispositivo, esse material se perde e não podemos recuperá-lo.` },
    { t: 'Dados que coletamos', body: `Coletamos apenas os dados necessários para operar o serviço:`, list: [
      `**Conta:** email, senha com hash e UUID do usuário (armazenados pelo Supabase).`,
      `**Assinatura:** ID de licença na Freemius, ID do plano e do preço, plano (mensal ou anual), status e período vigente.`,
      `**Uso:** contador diário de downloads e exports por usuário (para aplicar os limites do plano Free).`,
      `**Perfil:** nome opcional e avatar (se você carregar). O avatar é reduzido localmente antes do upload.`,
    ], after: `Não coletamos dados de navegação cruzada, identificadores de publicidade, nem histórico do que você edita (isso vive no seu navegador).` },
    { t: 'Provedores que processam dados em nosso nome', body: `Para operar o serviço usamos provedores que recebem o mínimo necessário de dados:`, list: [
      `**Supabase** — autenticação, banco de dados e armazenamento do avatar. Opera dentro da União Europeia. Política de privacidade: {supabase}.`,
      `**Freemius, Inc.** — merchant of record para cobranças, faturamento, impostos e reembolsos. O Freemius coleta os dados de pagamento necessários à transação; nós nunca vemos nem armazenamos números de cartão. Dados pessoais como nome, email, detalhes de faturamento e informações da transação são coletados ou compartilhados com a Freemius para processar pagamentos, gerenciar assinaturas e licenças e oferecer suporte de faturamento. Política: {paddle}.`,
      `**Cloudflare** — DNS, CDN e proxy de proteção, e armazenamento (R2) da biblioteca pública de efeitos sonoros (1004 MP3 de uso comum, sem dados de usuários).`,
      `**Vercel** — hospedagem da aplicação.`,
    ], after: `Nenhum desses provedores recebe seus arquivos de vídeo, áudio ou imagem: eles nunca saem do seu navegador (ver cláusula 2).` },
    { t: 'Cookies e armazenamento local', body: `Usamos cookies e armazenamento do navegador para fins estritamente funcionais:`, list: [
      `**Sessão de autenticação** — para manter seu login entre visitas.`,
      `**Idioma preferido** — para lembrar em qual idioma você quer a interface.`,
      `**Preferências do editor** (proxies ativados/desativados) — em {localstorage}.`,
      `**Projetos em andamento e proxies de edição** — em {indexeddb}, apenas no seu dispositivo.`,
    ], after: `Não usamos cookies de terceiros para publicidade nem rastreamento de comportamento.` },
    { t: 'Para que usamos seus dados', list: [
      `Fornecer o serviço: autenticar você, aplicar os limites do plano Free e desbloquear o Plus quando corresponde.`,
      `Enviar emails de conta: confirmação de cadastro, redefinição de senha, mudanças na sua assinatura e avisos de segurança.`,
      `Responder às suas consultas em {contact}.`,
      `Cumprir obrigações legais e fiscais (o Freemius emite as faturas e liquida os impostos de cada país).`,
      `Detectar e prevenir abuso (downloads massivos sistemáticos para revenda, fraude de reembolso, ataques ao serviço).`,
    ] },
    { t: 'Retenção', body: `Conservamos seus dados de conta e assinatura enquanto sua conta estiver ativa e pelo tempo necessário para cumprir obrigações legais. Quando você cancela a assinatura, mantém o acesso até o final do período pago; ao encerrar a conta definitivamente, os dados pessoais são eliminados, salvo os que devamos conservar por lei (por exemplo, registros fiscais de transações).` },
    { t: 'Seus direitos', body: `Você pode exercer a qualquer momento os direitos de:`, list: [
      `**Acesso** — pedir quais dados temos sobre você.`,
      `**Retificação** — corrigir dados inexatos (email, nome, avatar).`,
      `**Supressão** — eliminar sua conta e os dados associados.`,
      `**Portabilidade** — receber seus dados em formato estruturado.`,
      `**Oposição** — opor-se a tratamentos específicos quando aplicável.`,
    ], after: `Para exercer qualquer desses direitos escreva para {contact}. Você também pode encerrar sua conta pela interface ou contatar diretamente o Freemius para temas de pagamento e faturamento.` },
    { t: 'Transferências internacionais', body: `O Clipedia é operado a partir do Uruguai, mas Supabase e Vercel podem armazenar dados na União Europeia e a Cloudflare em sua rede global. Os provedores aplicam mecanismos de transferência adequados (cláusulas contratuais padrão da UE, certificações de conformidade) e limitam o tratamento ao estritamente necessário para prestar o serviço. O Freemius processa pagamentos globalmente como merchant of record conforme as normas de cada jurisdição.` },
    { t: 'Segurança', body: `As senhas são armazenadas com hash pelo Supabase (nunca em texto plano). A comunicação com o site é cifrada por HTTPS. O segredo do webhook do Freemius é verificado com HMAC-SHA256 e comparação timing-safe. Os arquivos do usuário não atravessam nossos servidores (ver cláusula 2), o que reduz drasticamente a superfície de exposição.` },
    { t: 'Menores de idade', body: `O Clipedia não é dirigido a menores de 13 anos. Os planos pagos exigem ser maior de idade ou contar com autorização de um responsável. Se detectarmos que um menor criou uma conta sem a autorização correspondente, nós a eliminaremos.` },
    { t: 'Mudanças nesta política', body: `Podemos atualizar esta política; anunciaremos nesta página com nova data de versão e, para mudanças substanciais que afetem contas ativas, por email ao email da conta. O uso continuado do serviço após a mudança implica aceitação da nova versão.` },
    { t: 'Contato', body: `Para consultas sobre esta política e o tratamento dos seus dados:`, list: [
      `Privacidade e suporte geral: {contact}`,
      `Faturamento e reembolsos: pelo seu {account} ou contatando o Freemius como merchant of record.`,
    ] },
  ],
};

const ja: LegalDoc = {
  eyebrow: '法的情報', title: 'プライバシーポリシー',
  intro: `このポリシーは、Clipediaがどのようなデータを収集し、何に使い、あなたにどのような権利があるかを説明します。大前提はシンプルです。**あなたのファイルはブラウザの外に出ません**。`,
  updated: '最終更新:2026年12月4日',
  clauses: [
    { t: '運営者', body: `Clipediaはウルグアイから運営されています。このポリシーは、収集するデータ、その利用目的、あなたの権利について説明します。データの取扱に関する質問は {contact} までご連絡ください。` },
    { t: 'あなたのファイルはブラウザの外に出ません', body: `Clipediaの動画・音声・画像のすべての処理(変換・編集・書き出し・自動保存・プロキシ・フィルムストリップ・Wh字幕)は、WebAssemblyにより**すべてあなたの端末上**で行われます。あなたのメディアファイルがサーバーにアップロードされたり、第三者プロバイダーを経由することはありません。\n\nプロジェクトの自動保存と編集プロキシは、ブラウザのローカル {indexeddb} に保存されます。ブラウザデータを消去したり端末を変更した場合、その素材は失われ、復元できません。` },
    { t: '収集するデータ', body: `サービスの運営に必要なデータのみを収集します:`, list: [
      `**アカウント:** メールアドレス、ハッシュ化されたパスワード、ユーザーUUID(Supabaseが保存)。`,
      `**サブスクリプション:** FreemiusのライセンスID、プランと価格のID、プラン(月額または年額)、ステータス、現在の期間。`,
      `**利用状況:** ユーザーごとの1日あたりのダウンロード数と書き出し数(Freeプランの制限適用のため)。`,
      `**プロフィール:** 任意の名前とアバター(アップロードした場合)。アバターはアップロード前に端末上で縮小されます。`,
    ], after: `クロスサイト閲覧データ、広告識別子、編集内容の履歴は収集しません(それらはあなたのブラウザ内にあります)。` },
    { t: '当社のためにデータを処理するプロバイダー', body: `サービスの運営のため、必要最小限のデータを受け取るプロバイダーを利用しています:`, list: [
      `**Supabase** — 認証・データベース・アバター保存。EU内で運用。プライバシーポリシー: {supabase}。`,
      `**Freemius, Inc.** — 請求・発注・課税・返金のMerchant of Record。Freemiusは取引に必要な決済データを収集します。当社がカード番号を閲覧・保存することはありません。氏名・メールアドレス・請求情報・取引情報は、決済処理、サブスクリプションとライセンスの管理、請求サポートのためFreemiusにより収集または共有されます。ポリシー: {paddle}。`,
      `**Cloudflare** — DNS・CDN・保護プロキシ、および公開効果音ライブラリ(汎用MP3 1004点、ユーザーデータなし)の保存(R2)。`,
      `**Vercel** — アプリケーションのホスティング。`,
    ], after: `これらのプロバイダーのいずれも、あなたの動画・音声・画像ファイルを受け取りません。それらはブラウザの外に出ません(第2条参照)。` },
    { t: 'Cookieとローカル保存', body: `Cookieとブラウザストレージは、厳密に機能的な目的のみに使用します:`, list: [
      `**認証セッション** — 訪問間でログインを維持するため。`,
      `**希望言語** — インターフェースの言語を記憶するため。`,
      `**エディター設定**(プロキシの有効/無効) — {localstorage} に保存。`,
      `**進行中のプロジェクトと編集プロキシ** — {indexeddb} に保存、あなたの端末内のみ。`,
    ], after: `広告や行動追跡のためのサードパーティCookieは使用しません。` },
    { t: 'データの利用目的', list: [
      `サービスの提供:認証、Freeプランの制限適用、該当時のPlus解放。`,
      `アカウントメールの送信:登録確認、パスワード再設定、サブスクリプション変更、セキュリティ通知。`,
      `{contact} での問い合わせ対応。`,
      `法的・税務義務の履行(請求書の発行と各国の税の精算はFreemiusが行います)。`,
      `悪用の検出と防止(転売目的の組織的な大量ダウンロード、返金詐欺、サービスへの攻撃)。`,
    ] },
    { t: '保存期間', body: `アカウントとサブスクリプションのデータは、アカウント有効中および法的義務の履行に必要な期間保存します。サブスクリプションをキャンセルしても支払済み期間の終わりまでアクセスは維持されます。アカウントを完全に閉鎖する場合、個人データは削除されます(法令により保存が必要な取引の税務記録などを除く)。` },
    { t: 'あなたの権利', body: `以下の権利をいつでも行使できます:`, list: [
      `**アクセス** — 当社が保持するあなたのデータの開示を求めること。`,
      `**訂正** — 不正確なデータ(メール・名前・アバター)を訂正すること。`,
      `**削除** — アカウントと関連データを削除すること。`,
      `**ポータビリティ** — データを構造化された形式で受け取ること。`,
      `**異議** — 該当する特定の処理に異議を唱えること。`,
    ], after: `これらの権利の行使は {contact} までご連絡ください。インターフェースからアカウントを閉鎖することも、決済・請求についてはFreemiusに直接連絡することもできます。` },
    { t: '国際移転', body: `Clipediaはウルグアイから運営されますが、SupabaseとVercelはEU内に、Cloudflareはグローバルネットワークにデータを保存する場合があります。プロバイダーは適切な移転メカニズム(EU標準契約条項、コンプライアンス認証)を適用し、サービス提供に厳密に必要な範囲に処理を限定します。Freemiusは各国の規則のもと、Merchant of Record として世界中で決済を処理します。` },
    { t: 'セキュリティ', body: `パスワードはSupabaseによりハッシュ化して保存されます(平文なし)。サイトとの通信はHTTPSで暗号化されます。FreemiusウェブフックのシークレットはHMAC-SHA256とtiming-safe比較で検証されます。ユーザーファイルはサーバーを経由しないため(第2条参照)、露出面は大幅に縮小されます。` },
    { t: '未成年', body: `Clipediaは13歳未満を対象としません。有料プランには成年であること、または保護者の同意が必要です。同意なく未成年がアカウントを作成したことを確認した場合、削除します。` },
    { t: 'ポリシーの変更', body: `本ポリシーを更新する場合があります。このページに新しいバージョン日付を掲出し、有効なアカウントに影響する重要な変更はアカウントのメール宛に通知します。変更後の継続利用は新バージョンへの同意を意味します。` },
    { t: '連絡先', body: `本ポリシーとデータの取扱に関する問い合わせ:`, list: [
      `プライバシーと一般サポート: {contact}`,
      `請求と返金: {account} から、またはMerchant of Record であるFreemiusへ直接。`,
    ] },
  ],
};

export const PRIVACY_DICTS: Record<'es' | 'en' | 'pt' | 'ja' | 'zh', LegalDoc> = { es, en, pt, ja };

export const PRIVACY_LINK_LABELS: Record<'es' | 'en' | 'pt' | 'ja' | 'zh', Record<string, string>> = {
  es: { terms: 'Términos y Condiciones', refunds: 'Política de reembolsos', account: 'portal de tu cuenta', accountFooter: 'Tu cuenta', ai: 'Uso de IA', supabase: 'supabase.com/privacy', paddle: 'freemius.com/privacy', contact: 'soporte@clipedia.net' },
  en: { terms: 'Terms and Conditions', refunds: 'Refund Policy', account: 'account portal', accountFooter: 'Your account', ai: 'AI use', supabase: 'supabase.com/privacy', paddle: 'freemius.com/privacy', contact: 'soporte@clipedia.net' },
  pt: { terms: 'Termos e Condições', refunds: 'Política de Reembolsos', account: 'portal da sua conta', accountFooter: 'Sua conta', ai: 'Uso de IA', supabase: 'supabase.com/privacy', paddle: 'freemius.com/privacy', contact: 'soporte@clipedia.net' },
  ja: { terms: '利用規約', refunds: '返金ポリシー', account: 'アカウントポータル', accountFooter: 'アカウント', ai: 'AIの利用', supabase: 'supabase.com/privacy', paddle: 'freemius.com/privacy', contact: 'soporte@clipedia.net' },
};
// 中文: mismo documento que el español, traducido cláusula por cláusula.
Object.assign(PRIVACY_DICTS, { zh: PRIVACY_ZH });
Object.assign(PRIVACY_LINK_LABELS, { zh: PRIVACY_LABELS_ZH });
if (typeof window !== 'undefined') {
  const w = window as unknown as Record<string, unknown>;
  const bag = (w.__legalEs ?? {}) as Record<string, unknown>;
  bag['PRIVACY_DICTS'] = PRIVACY_DICTS.es;
  bag['PRIVACY_LINK_LABELS'] = PRIVACY_LINK_LABELS.es;
  w.__legalEs = bag;
}
