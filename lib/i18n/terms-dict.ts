import type { LegalDoc } from '@/components/LegalRich';
import { translateLegal, LEGAL_LABELS_ZH } from './legal-zh';
import { TERMS_ZH, TERMS_LABELS_ZH } from './terms-zh';

const es: LegalDoc = {
  eyebrow: 'Documento legal', title: 'Términos y Condiciones', summaryTitle: 'Resumen del Servicio',
  updated: 'Última actualización: 4 de diciembre de 2026.',
  summary: [
    `Todo el procesamiento de tus archivos ocurre en tu navegador. Nunca subimos tus videos a un servidor, y por lo tanto **no podemos verlos, respaldarlos ni recuperarlos**.`,
    `Los clips de la biblioteca son royalty-free: los usás en proyectos comerciales y los monetizás, pero no los revendés sueltos como si fueran tu propio stock.`,
    `Plus se renueva solo hasta que lo canceles. Cancelás cuando quieras desde tu cuenta y seguís adentro hasta el fin del período pagado.`,
    `Nada en estos términos limita derechos legales obligatorios de tu país.`,
  ],
  clauses: [
    { t: 'Quién presta el servicio', body: `Clipedia es una plataforma de metraje generado por IA y herramientas de video (conversor y editor "Studio") que se ejecutan íntegramente en el navegador. El servicio y la licencia de contenido los presta **Clipedia**, con domicilio en Uruguay. La venta, el cobro, la facturación y los impuestos de cada compra los realiza **Freemius, Inc.** como comerciante registrado (merchant of record); en tu resumen bancario el cargo figura como {descriptor}.` },
    { t: 'Aceptación', body: `Al crear una cuenta, descargar contenido o usar cualquier herramienta de Clipedia, aceptás estos términos. Si no estás de acuerdo, no uses el servicio.` },
    { t: 'Cuentas', body: `Necesitás una cuenta para descargar y para Plus. Debés ser mayor de edad para contratar planes pagos, o contar con autorización de tu tutor. Sos responsable de la veracidad de tus datos, de la custodia de tu contraseña y de toda actividad bajo tu cuenta. Podés tener una cuenta por persona. Podemos suspender o cerrar cuentas por fraude, abuso o violación de estos términos.` },
    { t: 'Procesamiento local y privacidad (característica esencial)', body: `La conversión, edición, export, autoguardado y proxies ocurren en tu dispositivo mediante WebAssembly; ningún archivo tuyo se sube a nuestros servidores. Como consecuencia, **no tenemos acceso ni copia de tus proyectos**: si borrás los datos del navegador o cambiás de dispositivo, ese material no puede recuperarse desde nuestro lado. Guardá tus propios respaldos. El tratamiento de datos de cuenta se describe en la {privacy}.` },
    { t: 'Planes y precios', body: `El plan Free incluye descargas y exports en 720p sin límite y sin marca de agua, hasta 3 descargas de clips en 1080p por día, 1 export del Studio en 1080p por día, y el conversor hasta 720p en formatos básicos. Clipedia Plus (USD 4.99/mes o USD 39.99/año) desbloquea descargas y exports ilimitados en 1080p y 4K, formatos WAV/FLAC/M4A, Subtitle Studio, todos los modelos de transcripción y ausencia de publicidad. Los precios se expresan en USD; el checkout muestra el total final con los impuestos de tu país antes de pagar. Podemos modificar precios con aviso previo; el cambio no afecta períodos ya pagados.` },
    { t: 'Renovación automática y cancelación', body: `Las suscripciones se renuevan automáticamente al vencimiento de cada período (mensual o anual) hasta que las canceles. Podés cancelar en cualquier momento desde tu {account}; al hacerlo no se generan nuevos cobros y mantenés el acceso completo hasta el final del período ya pagado. Los clips que hayas descargado bajo una licencia válida conservan su licencia después de la cancelación.` },
    { t: 'Licencia del contenido de la biblioteca', body: `Mientras tu licencia esté activa, te otorgamos una licencia **no exclusiva, mundial y perpetua** sobre cada clip que descargues, para usarlo, integrarlo y modificarlo dentro de tus propios proyectos (videos, publicidad, redes, clientes, monetización), incluso con fines comerciales. El contenido es generado por IA y curado por Clipedia; la licencia es no exclusiva: otros usuarios pueden descargar el mismo clip.`, listTitle: `**No podés:**`, list: [
      `revender, redistribuir o poner a disposición los archivos sueltos, o como biblioteca competitiva;`,
      `afirmar propiedad o exclusividad sobre ellos;`,
      `usarlos como marca, logo o elemento de identidad registrable;`,
      `emplearlos en contenido ilícito, difamatorio, pornográfico o que implique endoso de personas o marcas sin autorización.`,
    ] },
    { t: 'Tu contenido', body: `Todo lo que importás, editás o creás (videos, imágenes, audios, textos, proyectos) es y sigue siendo tuyo. No reclamamos derechos sobre tu material, y no lo recibimos ni lo almacenamos (ver cláusula 4). Sos responsable de contar con los derechos de todo lo que incorpores a tus proyectos.` },
    { t: 'Uso aceptable', body: `Queda prohibido: usar el servicio para fines ilícitos; eludir o automatizar cuotas y límites; abusar sistemáticamente de los mecanismos de reembolso o del plan Free para revender contenido; extraer o revender la biblioteca de forma masiva; atacar, sobrecargar o realizar ingeniería inversa del servicio; y compartir credenciales. El incumplimiento habilita la suspensión de la cuenta sin perjuicio de otras acciones.` },
    { t: 'Propiedad intelectual del software', body: `El código, el diseño, los iconos, la marca Clipedia y la interfaz son propiedad de su titular. Estos términos no otorgan licencia alguna sobre ellos más allá del uso normal del servicio.` },
    { t: 'Disponibilidad y cambios', body: `El servicio se ofrece tal como está disponible. Podemos mejorar, modificar o retirar funciones (incluidas funciones en beta) sin que ello genere derecho a compensación, respetando los períodos ya pagados. No garantizamos acceso ininterrumpido; el rendimiento del editor y del export depende de tu dispositivo y navegador.` },
    { t: 'Descargo y limitación de responsabilidad', body: `En la máxima medida permitida por ley, Clipedia no responde por lucro cesante, pérdida de datos o proyectos locales (ver cláusula 4), ni por daños indirectos. Nuestra responsabilidad total acumulada se limita al importe que hayas pagado por el servicio en los últimos 12 meses. Nada en esta cláusula limita derechos que la ley de tu país no permita excluir.` },
    { t: 'Pagos y facturación', body: `Las compras las gestiona Freemius, Inc., nuestro comerciante registrado (merchant of record), que procesa el pago, emite la facturación y liquida los impuestos de venta aplicables. Cada compra queda también sujeta a los términos de Freemius que se muestran en el checkout. Clipedia sigue siendo responsable de proporcionar el producto y su soporte según estos términos.` },
  { t: 'Ley aplicable', body: `Estos términos se rigen por las leyes de Uruguay, con jurisdicción de los tribunales de Montevideo, sin perjuicio de las normas de protección al consumidor de tu domicilio que resulten de aplicación obligatoria. Las disputas relativas al cobro pueden gestionarse también ante Freemius como comerciante registrado.` },
    { t: 'Cambios a estos términos', body: `Podemos actualizarlos; lo anunciaremos en esta página con nueva fecha de versión y, para cambios sustanciales que afecten cuentas pagas, por correo. El uso continuado después del cambio implica aceptación.` },
    { t: 'Contacto', body: `{contact} · Clipedia se opera desde Uruguay.` },
  ],
};

const en: LegalDoc = {
  eyebrow: 'Legal document', title: 'Terms and Conditions', summaryTitle: 'Service Summary',
  updated: 'Last updated: December 4, 2026.',
  summary: [
    `All processing of your files happens in your browser. We never upload your videos to a server, and therefore **we cannot see, back up, or recover them**.`,
    `Library clips are royalty-free: use them in commercial projects and monetize them, but do not resell them standalone as if they were your own stock.`,
    `Plus renews automatically until you cancel. Cancel anytime from your account and keep access until the end of the paid period.`,
    `Nothing in these terms limits mandatory legal rights in your country.`,
  ],
  clauses: [
    { t: 'Who provides the service', body: `Clipedia is a platform of AI-generated footage and video tools (converter and the "Studio" editor) that runs entirely in the browser. The service and the content license are provided by **Clipedia**, based in Uruguay. The sale, collection, invoicing and taxes of each purchase are handled by **Freemius, Inc.** as merchant of record; on your bank statement the charge appears as {descriptor}.` },
    { t: 'Acceptance', body: `By creating an account, downloading content, or using any Clipedia tool, you accept these terms. If you do not agree, do not use the service.` },
    { t: 'Accounts', body: `You need an account to download and for Plus. You must be of legal age to contract paid plans, or have your guardian's authorization. You are responsible for the accuracy of your data, the custody of your password, and all activity under your account. One account per person. We may suspend or close accounts for fraud, abuse, or violation of these terms.` },
    { t: 'Local processing and privacy (essential feature)', body: `Conversion, editing, export, autosave and proxies happen on your device via WebAssembly; no file of yours is uploaded to our servers. As a result, **we have no access to or copy of your projects**: if you clear browser data or change device, that material cannot be recovered from our side. Keep your own backups. Account data handling is described in the {privacy}.` },
    { t: 'Plans and pricing', body: `The Free plan includes unlimited 720p downloads and exports without watermark, up to 3 clip downloads in 1080p per day, 1 Studio export in 1080p per day, and the converter up to 720p in basic formats. Clipedia Plus (USD 4.99/month or USD 39.99/year) unlocks unlimited 1080p and 4K downloads and exports, WAV/FLAC/M4A formats, Subtitle Studio, all transcription models, and no advertising. Prices are in USD; checkout shows the final total including your country's taxes before payment. We may change prices with prior notice; changes do not affect periods already paid.` },
    { t: 'Automatic renewal and cancellation', body: `Subscriptions renew automatically at the end of each period (monthly or yearly) until you cancel. You may cancel at any time from your {account}; doing so stops future charges and you keep full access until the end of the period already paid. Clips downloaded under a valid license keep their license after cancellation.` },
    { t: 'License of library content', body: `While your license is active, we grant you a **non-exclusive, worldwide, perpetual** license over each clip you download, to use, integrate and modify it within your own projects (videos, advertising, social media, clients, monetization), including commercial purposes. Content is AI-generated and curated by Clipedia; the license is non-exclusive: other users may download the same clip.`, listTitle: `**You may not:**`, list: [
      `resell, redistribute or make the standalone files available, or as a competing library;`,
      `claim ownership or exclusivity over them;`,
      `use them as a trademark, logo or registrable identity element;`,
      `use them in unlawful, defamatory or pornographic content, or content implying endorsement of people or brands without authorization.`,
    ] },
    { t: 'Your content', body: `Everything you import, edit or create (videos, images, audio, texts, projects) is and remains yours. We claim no rights over your material, and we do not receive or store it (see clause 4). You are responsible for having the rights to everything you incorporate into your projects.` },
    { t: 'Acceptable use', body: `Prohibited: using the service for unlawful purposes; circumventing or automating quotas and limits; systematically abusing refund mechanisms or the Free plan to resell content; massively extracting or reselling the library; attacking, overloading or reverse-engineering the service; and sharing credentials. Breach enables account suspension without prejudice to other actions.` },
    { t: 'Software intellectual property', body: `The code, design, icons, Clipedia brand and interface are property of their owner. These terms grant no license over them beyond normal use of the service.` },
    { t: 'Availability and changes', body: `The service is provided as available. We may improve, modify or retire features (including beta features) without creating any right to compensation, respecting periods already paid. We do not guarantee uninterrupted access; editor and export performance depends on your device and browser.` },
    { t: 'Disclaimer and limitation of liability', body: `To the maximum extent permitted by law, Clipedia is not liable for lost profits, loss of local data or projects (see clause 4), or indirect damages. Our total cumulative liability is limited to the amount you paid for the service in the last 12 months. Nothing in this clause limits rights that the law of your country does not allow to be excluded.` },
    { t: 'Payments and billing', body: `Purchases are handled by Freemius, Inc., our Merchant of Record, which manages payment processing, billing, and applicable sales taxes. Purchases are also subject to the Freemius terms presented at checkout. We remain responsible for providing the product and product support under these Terms.` },
  { t: 'Governing law', body: `These terms are governed by the laws of Uruguay, with jurisdiction of the courts of Montevideo, without prejudice to mandatory consumer-protection rules of your residence. Disputes regarding charges may also be handled with Freemius as merchant of record.` },
    { t: 'Changes to these terms', body: `We may update them; we will announce it on this page with a new version date and, for material changes affecting paid accounts, by email. Continued use after the change implies acceptance.` },
    { t: 'Contact', body: `{contact} · Clipedia is operated from Uruguay.` },
  ],
};

const pt: LegalDoc = {
  eyebrow: 'Documento legal', title: 'Termos e Condições', summaryTitle: 'Resumo do Serviço',
  updated: 'Última atualização: 4 de dezembro de 2026.',
  summary: [
    `Todo o processamento dos seus arquivos acontece no seu navegador. Nunca enviamos seus vídeos a um servidor e, portanto, **não podemos vê-los, fazer backup nem recuperá-los**.`,
    `Os clipes da biblioteca são royalty-free: use em projetos comerciais e monetize, mas não os revenda soltos como se fossem seu próprio stock.`,
    `O Plus renova sozinho até que você cancele. Cancele quando quiser na sua conta e mantenha o acesso até o fim do período pago.`,
    `Nada nestes termos limita direitos legais obrigatórios do seu país.`,
  ],
  clauses: [
    { t: 'Quem presta o serviço', body: `Clipedia é uma plataforma de metragem gerada por IA e ferramentas de vídeo (conversor e editor "Studio") que roda inteiramente no navegador. O serviço e a licença de conteúdo são prestados por **Clipedia**, com domicílio no Uruguai. A venda, a cobrança, o faturamento e os impostos de cada compra são processados por **Freemius, Inc.** como merchant of record; no seu extrato bancário a cobrança aparece como {descriptor}.` },
    { t: 'Aceitação', body: `Ao criar uma conta, baixar conteúdo ou usar qualquer ferramenta do Clipedia, você aceita estes termos. Se não concorda, não use o serviço.` },
    { t: 'Contas', body: `Você precisa de uma conta para baixar e para o Plus. Deve ser maior de idade para contratar planos pagos, ou ter autorização do responsável. Você é responsável pela veracidade dos seus dados, pela guarda da sua senha e por toda atividade sob sua conta. Uma conta por pessoa. Podemos suspender ou encerrar contas por fraude, abuso ou violação destes termos.` },
    { t: 'Processamento local e privacidade (característica essencial)', body: `Conversão, edição, export, autossave e proxies acontecem no seu dispositivo via WebAssembly; nenhum arquivo seu é enviado aos nossos servidores. Como consequência, **não temos acesso nem cópia dos seus projetos**: se você limpar os dados do navegador ou trocar de dispositivo, esse material não pode ser recuperado do nosso lado. Guarde seus próprios backups. O tratamento de dados da conta está descrito na {privacy}.` },
    { t: 'Planos e preços', body: `O plano Free inclui downloads e exports em 720p sem limite e sem marca d'água, até 3 downloads de clipes em 1080p por dia, 1 export do Studio em 1080p por dia, e o conversor até 720p em formatos básicos. O Clipedia Plus (USD 4,99/mês ou USD 39,99/ano) desbloqueia downloads e exports ilimitados em 1080p e 4K, formatos WAV/FLAC/M4A, Subtitle Studio, todos os modelos de transcrição e ausência de publicidade. Os preços são em USD; o checkout mostra o total final com os impostos do seu país antes do pagamento. Podemos alterar preços com aviso prévio; a mudança não afeta períodos já pagos.` },
    { t: 'Renovação automática e cancelamento', body: `As assinaturas renovam automaticamente no fim de cada período (mensal ou anual) até que você cancele. Você pode cancelar a qualquer momento na sua {account}; ao fazê-lo, não há novas cobranças e você mantém acesso completo até o fim do período já pago. Os clipes baixados sob licença válida mantêm a licença após o cancelamento.` },
    { t: 'Licença do conteúdo da biblioteca', body: `Enquanto sua licença estiver ativa, concedemos uma licença **não exclusiva, mundial e perpétua** sobre cada clip que você baixar, para usá-lo, integrá-lo e modificá-lo dentro dos seus próprios projetos (vídeos, publicidade, redes, clientes, monetização), inclusive para fins comerciais. O conteúdo é gerado por IA e curado pelo Clipedia; a licença é não exclusiva: outros usuários podem baixar o mesmo clip.`, listTitle: `**Você não pode:**`, list: [
      `revender, redistribuir ou disponibilizar os arquivos soltos, ou como biblioteca concorrente;`,
      `afirmar propriedade ou exclusividade sobre eles;`,
      `usá-los como marca, logo ou elemento de identidade registrável;`,
      `empregá-los em conteúdo ilícito, difamatório ou pornográfico, ou que implique endosso de pessoas ou marcas sem autorização.`,
    ] },
    { t: 'Seu conteúdo', body: `Tudo o que você importa, edita ou cria (vídeos, imagens, áudios, textos, projetos) é e continua sendo seu. Não reivindicamos direitos sobre seu material, e não o recebemos nem armazenamos (ver cláusula 4). Você é responsável por ter os direitos de tudo o que incorporar aos seus projetos.` },
    { t: 'Uso aceitável', body: `É proibido: usar o serviço para fins ilícitos; burlar ou automatizar cotas e limites; abusar sistematicamente dos mecanismos de reembolso ou do plano Free para revender conteúdo; extrair ou revender a biblioteca em massa; atacar, sobrecarregar ou fazer engenharia reversa do serviço; e compartilhar credenciais. O descumprimento habilita a suspensão da conta sem prejuízo de outras ações.` },
    { t: 'Propriedade intelectual do software', body: `O código, o design, os ícones, a marca Clipedia e a interface são propriedade do seu titular. Estes termos não concedem licença sobre eles além do uso normal do serviço.` },
    { t: 'Disponibilidade e mudanças', body: `O serviço é oferecido tal como disponível. Podemos melhorar, modificar ou retirar funções (incluindo funções em beta) sem que isso gere direito a compensação, respeitando períodos já pagos. Não garantimos acesso ininterrupto; o desempenho do editor e do export depende do seu dispositivo e navegador.` },
    { t: 'Exclusão e limitação de responsabilidade', body: `Na máxima medida permitida por lei, o Clipedia não responde por lucro cessante, perda de dados ou projetos locais (ver cláusula 4), nem por danos indiretos. Nossa responsabilidade total acumulada limita-se ao valor que você pagou pelo serviço nos últimos 12 meses. Nada nesta cláusula limita direitos que a lei do seu país não permita excluir.` },
    { t: 'Pagamentos e faturamento', body: `As compras são processadas pela Freemius, Inc., nosso merchant of record, que gerencia o processamento do pagamento, o faturamento e os impostos de venda aplicáveis. As compras também estão sujeitas aos termos da Freemius apresentados no checkout. A Clipedia continua responsável por fornecer o produto e o suporte segundo estes termos.` },
  { t: 'Lei aplicável', body: `Estes termos são regidos pelas leis do Uruguai, com jurisdição dos tribunais de Montevidéu, sem prejuízo das normas de proteção ao consumidor do seu domicílio que sejam de aplicação obrigatória. Disputas relativas à cobrança também podem ser tratadas com a Freemius como merchant of record.` },
    { t: 'Alterações destes termos', body: `Podemos atualizá-los; anunciaremos nesta página com nova data de versão e, para mudanças substanciais que afetem contas pagas, por e-mail. O uso continuado após a mudança implica aceitação.` },
    { t: 'Contato', body: `{contact} · O Clipedia é operado a partir do Uruguai.` },
  ],
};

const ja: LegalDoc = {
  eyebrow: '法的情報', title: '利用規約', summaryTitle: 'サービス概要',
  updated: '最終更新:2026年12月4日',
  summary: [
    `ファイルのすべての処理はブラウザ内で行われます。動画がサーバーにアップロードされることはなく、そのため**当社が閲覧・バックアップ・復元することはできません**。`,
    `ライブラリのクリップはロイヤルティーフリーです。商業プロジェクトで利用・収益化できますが、単体ファイルとして自社ストックのように転売することはできません。`,
    `Plusはキャンセルするまで自動更新されます。アカウントからいつでもキャンセルでき、支払済み期間の終わりまでアクセスが続きます。`,
    `本規約は、お住まいの国の強行的な法的権利を制限しません。`,
  ],
  clauses: [
    { t: 'サービス提供者', body: `Clipediaは、AI生成フッテージと動画ツール(コンバーターとエディター「Studio」)をすべてブラウザ上で提供するプラットフォームです。サービスとコンテンツライセンスは、ウルグアイを拠点とする **Clipedia** が提供します。各購入の販売・請求・課税は、Merchant of Record として **Freemius, Inc.** が処理します。明細には {descriptor} と表示されます。` },
    { t: '同意', body: `アカウント作成、コンテンツのダウンロード、またはClipediaのツール利用により、本規約に同意したものとみなされます。同意できない場合は利用しないでください。` },
    { t: 'アカウント', body: `ダウンロードとPlusの利用にはアカウントが必要です。有料プランの契約には成年であること、または保護者の同意が必要です。登録情報の正確さ、パスワードの管理、アカウント上のすべての活動はお客様の責任です。アカウントは一人ひとつです。詐欺・悪用・規約違反によりアカウントを停止または閉鎖する場合があります。` },
    { t: 'ローカル処理とプライバシー(本質的な特徴)', body: `変換・編集・書き出し・自動保存・プロキシはWebAssemblyにより端末上で処理され、ファイルがサーバーにアップロードされることはありません。そのため、**プロジェクトへのアクセスもコピーも当社にはありません**。ブラウザデータを消去したり端末を変更した場合、その素材は当社側から復元できません。バックアップはご自身で保管してください。アカウントデータの取扱いは{privacy}に記載しています。` },
    { t: 'プランと価格', body: `Freeプランは、720pのダウンロードと書き出しが無制限・ウォーターマークなし、1080pクリップのダウンロード1日3件、Studioの1080p書き出し1日1件、コンバーターは720pまでの基本フォーマットを含みます。Clipedia Plus(月額USD 4.99または年額USD 39.99)は、1080pと4Kの無制限ダウンロード・書き出し、WAV/FLAC/M4A、Subtitle Studio、すべての文字起こしモデル、広告なしを解放します。価格はUSD表示で、チェックアウトはお住まいの国の税金を含む最終合計を支払前に表示します。価格は事前通知のもと変更することがあり、変更は支払済み期間に影響しません。` },
    { t: '自動更新とキャンセル', body: `サブスクリプションは、キャンセルするまで各期間(月額または年額)の終了時に自動更新されます。{account}からいつでもキャンセルでき、以降の請求は止まり、支払済み期間の終わりまでフルアクセスが続きます。有効なライセンスのもとでダウンロードしたクリップのライセンスは、キャンセル後も維持されます。` },
    { t: 'ライブラリコンテンツのライセンス', body: `ライセンス有効中、ダウンロードした各クリップについて、自社プロジェクト(動画・広告・SNS・クライアント案件・収益化含む)内での利用・統合・改変を認める**非独占・全世界・無期限**のライセンスを付与します(商業利用含む)。コンテンツはAI生成でClipediaがキュレーションしており、ライセンスは非独占です。他のユーザーが同じクリップをダウンロードする場合があります。`, listTitle: `**禁止事項:**`, list: [
      `ファイルを単体で、または競合するライブラリとして再販・配布・提供すること;`,
      `所有権や独占性を主張すること;`,
      `商標・ロゴ・登録可能な識別要素として使用すること;`,
      `違法・名誉毀損・ポルノ、または無許可で人物やブランドの推奨を示唆するコンテンツに使用すること。`,
    ] },
    { t: 'お客様のコンテンツ', body: `インポート・編集・作成したすべて(動画・画像・音声・テキスト・プロジェクト)はお客様のものです。当社はお客様の素材に権利を主張せず、受け取りも保存もしません(第4条参照)。プロジェクトに取り込むすべての権利をお客様が有していることが前提です。` },
    { t: '許容される利用', body: `禁止:違法目的での利用、クォータや制限の回避・自動化、返金仕組みやFreeプランの組織的な悪用によるコンテンツ転売、ライブラリの大量抽出・転売、サービスへの攻撃・過負荷・リバースエンジニアリング、認証情報の共有。違反時はアカウント停止その他の措置を講じることができます。` },
    { t: 'ソフトウェアの知的財産', body: `コード・デザイン・アイコン・Clipediaブランド・インターフェースは権利者の財産です。本規約はサービスの通常の利用を超えるライセンスを付与しません。` },
    { t: '提供状況と変更', body: `サービスは提供現状のままです。支払済み期間を尊重したうえで、機能(ベータ含む)の改善・変更・廃止を補償なしに行う場合があります。無停止のアクセスは保証しません。エディターと書き出しの性能は端末とブラウザに依存します。` },
    { t: '免責と責任の制限', body: `法令の許す最大限の範囲で、Clipediaは逸失利益、ローカルデータやプロジェクトの喪失(第4条参照)、間接損害について責任を負いません。当社の累積責任総額は、直近12か月にお支払いいただいた金額を上限とします。本条は、お住まいの国の法律が排除を許さない権利を制限しません。` },
    { t: '決済と請求', body: `購入はMerchant of RecordであるFreemius, Inc.が処理し、決済処理・請求・適用される消費税の精算を担当します。購入にはチェックアウトで提示されるFreemiusの規約も適用されます。製品とサポートの提供は引き続きClipediaがこれらの規約に基づき責任を負います。` },
  { t: '準拠法', body: `本規約はウルグアイ法に準拠し、モンテビデオ裁判所を管轄とします。ただしお住まいの地域の強行的な消費者保護規定を妨げません。請求に関する紛争は、Merchant of Record であるFreemiusとも処理できます。` },
    { t: '規約の変更', body: `本規約を更新する場合があります。このページに新しいバージョン日付を掲出し、有料アカウントに影響する重要な変更はメールでも通知します。変更後の継続利用は同意を意味します。` },
    { t: '連絡先', body: `{contact} · Clipediaはウルグアイから運営されています。` },
  ],
};

export const TERMS_DICTS: Record<'es' | 'en' | 'pt' | 'ja' | 'zh', LegalDoc> = { es, en, pt, ja };

export const TERMS_LINK_LABELS: Record<'es' | 'en' | 'pt' | 'ja' | 'zh', { refunds: string; privacy: string; account: string; contact: string }> = {
  es: { refunds: 'Política de reembolsos', privacy: 'Política de Privacidad', account: 'Tu cuenta y cancelación', ai: 'Uso de IA', contact: 'soporte@clipedia.net' },
  en: { refunds: 'Refund Policy', privacy: 'Privacy Policy', account: 'Your account & cancellation', ai: 'AI use', contact: 'soporte@clipedia.net' },
  pt: { refunds: 'Política de Reembolsos', privacy: 'Política de Privacidade', account: 'Sua conta e cancelamento', ai: 'Uso de IA', contact: 'soporte@clipedia.net' },
  ja: { refunds: '返金ポリシー', privacy: 'プライバシーポリシー', account: 'アカウントとキャンセル', ai: 'AIの利用', contact: 'soporte@clipedia.net' },
};
// 中文: mismo documento que el español, traducido cláusula por cláusula.
Object.assign(TERMS_DICTS, { zh: TERMS_ZH });
Object.assign(TERMS_LINK_LABELS, { zh: TERMS_LABELS_ZH });
if (typeof window !== 'undefined') {
  const w = window as unknown as Record<string, unknown>;
  const bag = (w.__legalEs ?? {}) as Record<string, unknown>;
  bag['TERMS_DICTS'] = TERMS_DICTS.es;
  bag['TERMS_LINK_LABELS'] = TERMS_LINK_LABELS.es;
  w.__legalEs = bag;
}
