import type { BaseLanguageCode } from './resolver';

export interface TranslationPack {
  nav: {
    commodities: string;
    about: string;
    tradeMap: string;
    workspace: string;
    requestQuote: string;
  };
  hero: {
    attribution: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    toggle2d: string;
    toggle3d: string;
    originLabel: string;
  };
  sections: {
    catalogTitle: string;
    catalogSubtitle: string;
    allCommodities: string;
    viewSpecs: string;
    tradeTitle: string;
    tradeSubtitle: string;
    aboutTitle: string;
    aboutBody: string;
    rfqTitle: string;
    rfqSubtitle: string;
    footerTagline: string;
    demoNote: string;
  };
  rfq: {
    company: string;
    contact: string;
    email: string;
    phone: string;
    country: string;
    commodity: string;
    quantity: string;
    incoterm: string;
    destinationPort: string;
    targetDelivery: string;
    notes: string;
    submit: string;
    draftSaved: string;
    offlineQueued: string;
    successTitle: string;
    reset: string;
  };
  workspace: {
    title: string;
    overview: string;
    rfqs: string;
    suppliers: string;
    costing: string;
    agents: string;
    automation: string;
    dataLayer: string;
    backToSite: string;
    installApp: string;
  };
}

export const TRANSLATIONS: Record<BaseLanguageCode, TranslationPack> = {
  en: {
    nav: {
      commodities: 'Commodities',
      about: 'About',
      tradeMap: 'Global Trade',
      workspace: 'Workspace',
      requestQuote: 'Request Quote',
    },
    hero: {
      attribution: 'A brand of PT. Tunas Bertumbuh Group',
      headline: 'Structured global trading for Indonesian origin commodities.',
      subheadline:
        'Direct sourcing, quality verification, deterministic EXW/FOB/CIF costing, and human-governed AI workflows linking Central Java and Sulawesi to international buyers.',
      primaryCta: 'Request a Quotation',
      secondaryCta: 'Open Business Workspace',
      toggle2d: '2D Map',
      toggle3d: '3D Globe',
      originLabel: 'Origin Hub · Mount Muria, Central Java',
    },
    sections: {
      catalogTitle: 'Export Commodity Portfolio',
      catalogSubtitle:
        'Traceable agricultural, coconut derivative, and industrial energy commodities prepared for international B2B and wholesale trade.',
      allCommodities: 'All',
      viewSpecs: 'View Specifications',
      tradeTitle: 'Global Trade Corridors',
      tradeSubtitle:
        'Coordinating container shipments from Tanjung Emas, Tanjung Perak, Bitung, and Makassar to major destination hubs.',
      aboutTitle: 'Governance Meets Physical Trade',
      aboutBody:
        'COMOVIA operates as a modular trading ecosystem combining verified smallholder supply chains with Zero-SQL operational architecture, deterministic costing rules, and mandatory human approvals on every commercial commitment.',
      rfqTitle: 'Buyer Inquiry & RFQ',
      rfqSubtitle:
        'Submit your target specification, volume, and Incoterm. Drafts save automatically offline via IndexedDB for reliable mobile access.',
      footerTagline: 'A brand of PT. Tunas Bertumbuh Group · Indonesia',
      demoNote: 'Demonstration environment using clearly labeled sample records.',
    },
    rfq: {
      company: 'Company Name',
      contact: 'Contact Person',
      email: 'Business Email',
      phone: 'Phone / WhatsApp',
      country: 'Destination Country',
      commodity: 'Commodity',
      quantity: 'Order Volume (MT)',
      incoterm: 'Incoterm',
      destinationPort: 'Destination Port',
      targetDelivery: 'Target Delivery Date',
      notes: 'Specification & Packaging Notes',
      submit: 'Submit Buyer RFQ',
      draftSaved: 'Draft saved offline',
      offlineQueued: 'Offline — queued for safe sync',
      successTitle: 'RFQ Recorded Successfully',
      reset: 'Submit Another Inquiry',
    },
    workspace: {
      title: 'Business Workspace',
      overview: 'Overview',
      rfqs: 'RFQ Pipeline',
      suppliers: 'Suppliers',
      costing: 'Costing Engine',
      agents: 'AI Agents',
      automation: 'Approvals & Jobs',
      dataLayer: 'Zero-SQL Data',
      backToSite: 'Public Site',
      installApp: 'Install App',
    },
  },
  id: {
    nav: {
      commodities: 'Komoditas',
      about: 'Tentang',
      tradeMap: 'Rute Global',
      workspace: 'Ruang Kerja',
      requestQuote: 'Minta Penawaran',
    },
    hero: {
      attribution: 'Merek dari PT. Tunas Bertumbuh Group',
      headline: 'Ekosistem perdagangan global terstruktur untuk komoditas asal Indonesia.',
      subheadline:
        'Pengadaan langsung, verifikasi mutu, kalkulasi biaya EXW/FOB/CIF deterministik, dan alur kerja AI dengan persetujuan manusia dari Jawa Tengah & Sulawesi ke pasar dunia.',
      primaryCta: 'Ajukan Permintaan RFQ',
      secondaryCta: 'Buka Ruang Kerja Bisnis',
      toggle2d: 'Peta 2D',
      toggle3d: 'Globe 3D',
      originLabel: 'Pusat Asal · Gunung Muria, Jawa Tengah',
    },
    sections: {
      catalogTitle: 'Portofolio Komoditas Ekspor',
      catalogSubtitle:
        'Komoditas pertanian, turunan kelapa, dan briket energi terlacakan untuk kebutuhan B2B domestik maupun ekspor internasional. Mendukung penutur Bahasa Melayu, Jawa, Sunda, Bali & Nusantara.',
      allCommodities: 'Semua',
      viewSpecs: 'Lihat Spesifikasi',
      tradeTitle: 'Koridor Perdagangan Global',
      tradeSubtitle:
        'Mengkoordinasikan pengiriman kontainer dari Tanjung Emas, Tanjung Perak, Bitung, dan Makassar ke pelabuhan tujuan utama.',
      aboutTitle: 'Tata Kelola Bertemu Perdagangan Nyata',
      aboutBody:
        'COMOVIA hadir sebagai ekosistem dagang modular yang memadukan rantai pasok terverifikasi, arsitektur data Zero-SQL berbasis Google Sheets/Apps Script, kalkulator margin deterministik, dan persetujuan manusia wajib di setiap keputusan komersial.',
      rfqTitle: 'Formulir Permintaan Pembeli (RFQ)',
      rfqSubtitle:
        'Kirimkan spesifikasi, volume, dan Incoterm kebutuhan Anda. Draf tersimpan otomatis secara offline melalui IndexedDB.',
      footerTagline: 'Merek dari PT. Tunas Bertumbuh Group · Indonesia',
      demoNote: 'Lingkungan demonstrasi dengan data contoh yang ditandai jelas.',
    },
    rfq: {
      company: 'Nama Perusahaan',
      contact: 'Nama Kontak',
      email: 'Email Bisnis',
      phone: 'Telepon / WhatsApp',
      country: 'Negara Tujuan',
      commodity: 'Komoditas',
      quantity: 'Volume Pesanan (MT)',
      incoterm: 'Incoterm',
      destinationPort: 'Pelabuhan Tujuan',
      targetDelivery: 'Target Pengiriman',
      notes: 'Catatan Spesifikasi & Kemasan',
      submit: 'Kirim RFQ Pembeli',
      draftSaved: 'Draf tersimpan offline',
      offlineQueued: 'Offline — antre sinkronisasi aman',
      successTitle: 'RFQ Berhasil Dicatat',
      reset: 'Buat Permintaan Lain',
    },
    workspace: {
      title: 'Ruang Kerja Bisnis',
      overview: 'Ringkasan',
      rfqs: 'Manajemen RFQ',
      suppliers: 'Pemasok',
      costing: 'Kalkulator Biaya',
      agents: 'Agen AI',
      automation: 'Persetujuan & Otomasi',
      dataLayer: 'Data Zero-SQL',
      backToSite: 'Situs Publik',
      installApp: 'Pasang Aplikasi',
    },
  },
  zh: {
    nav: { commodities: '大宗商品', about: '关于我们', tradeMap: '全球贸易', workspace: '工作台', requestQuote: '获取报价' },
    hero: {
      attribution: 'PT. Tunas Bertumbuh Group 旗下品牌',
      headline: '面向印尼原产大宗商品的结构化全球贸易平台。',
      subheadline: '直采溯源、品质核验、确定性 EXW/FOB/CIF 成本核算与人工审批驱动的 AI 贸易工作流。',
      primaryCta: '提交询价 (RFQ)',
      secondaryCta: '进入业务工作台',
      toggle2d: '2D 地图',
      toggle3d: '3D 地球',
      originLabel: '原产地枢纽 · 中爪哇穆里亚山',
    },
    sections: {
      catalogTitle: '出口商品目录',
      catalogSubtitle: '可溯源的农产品、椰子衍生物与工业炭块，服务国际 B2B 采购商。',
      allCommodities: '全部',
      viewSpecs: '查看规格',
      tradeTitle: '全球贸易航线',
      tradeSubtitle: '统筹印尼主要港口发往欧洲、中东、东亚及美洲的集装箱海运。',
      aboutTitle: '严谨治理赋能实体贸易',
      aboutBody: 'COMOVIA 结合已核验供应链、零 SQL Google Sheets/Apps Script 数据架构、确定性成本引擎及强制人工审批机制。',
      rfqTitle: '买家询价单 (RFQ)',
      rfqSubtitle: '提交目标规格、数量及贸易条款。草稿自动离线保存至 IndexedDB。',
      footerTagline: 'PT. Tunas Bertumbuh Group 旗下品牌 · 印度尼西亚',
      demoNote: '演示环境使用明确标识的示例数据。',
    },
    rfq: {
      company: '公司名称', contact: '联系人', email: '商务邮箱', phone: '电话 / WhatsApp', country: '目的国',
      commodity: '商品', quantity: '采购数量 (吨)', incoterm: '贸易条款', destinationPort: '目的港', targetDelivery: '目标交期',
      notes: '规格与包装备注', submit: '提交询价', draftSaved: '草稿已离线保存', offlineQueued: '离线中 — 已加入同步队列',
      successTitle: '询价单已成功记录', reset: '提交新询价',
    },
    workspace: {
      title: '业务工作台', overview: '总览', rfqs: 'RFQ 管理', suppliers: '供应商', costing: '成本核算',
      agents: 'AI 智能体', automation: '审批与任务', dataLayer: '零 SQL 数据', backToSite: '返回官网', installApp: '安装应用',
    },
  },
  ar: {
    nav: { commodities: 'السلع', about: 'عن الشركة', tradeMap: 'التجارة العالمية', workspace: 'مساحة العمل', requestQuote: 'طلب عرض سعر' },
    hero: {
      attribution: 'علامة تجارية تابعة لمجموعة PT. Tunas Bertumbuh Group',
      headline: 'تجارة عالمية منظمة للسلع الإندونيسية الأصلية.',
      subheadline: 'توريد مباشر، وفحص جودة، وحساب تكاليف EXW/FOB/CIF بدقة، وسير عمل ذكي بموافقة بشرية إلزامية.',
      primaryCta: 'إرسال طلب تسعير',
      secondaryCta: 'دخول مساحة العمل',
      toggle2d: 'خريطة 2D',
      toggle3d: 'كرة 3D',
      originLabel: 'مركز المنشأ · جبل موريا، جاوة الوسطى',
    },
    sections: {
      catalogTitle: 'محفظة سلع التصدير',
      catalogSubtitle: 'سلع زراعية ومشتقات جوز الهند وفحم القوالب القابلة للتتبع لأسواق الأعمال العالمية.',
      allCommodities: 'الكل',
      viewSpecs: 'عرض المواصفات',
      tradeTitle: 'ممرات التجارة العالمية',
      tradeSubtitle: 'تنسيق الشحن بالحاويات من موانئ إندونيسيا الرئيسية إلى مراكز الاستيراد العالمية.',
      aboutTitle: 'الحوكمة تلتقي بالتجارة الفعلية',
      aboutBody: 'تجمع COMOVIA بين سلاسل التوريد الموثقة وهندسة Zero-SQL وحاسبات التكلفة الدقيقة والموافقة البشرية الإلزامية.',
      rfqTitle: 'استفسار المشتري وطلب التسعير',
      rfqSubtitle: 'أدخل المواصفات والكمية وشروط الشحن. يتم حفظ المسودات تلقائياً دون اتصال.',
      footerTagline: 'علامة تجارية تابعة لـ PT. Tunas Bertumbuh Group · إندونيسيا',
      demoNote: 'بيئة عرض تجريبية باستخدام بيانات نموذجية موضحة.',
    },
    rfq: {
      company: 'اسم الشركة', contact: 'اسم المسؤول', email: 'البريد الإلكتروني', phone: 'الهاتف / واتساب', country: 'دولة الوجهة',
      commodity: 'السلعة', quantity: 'الكمية (طن متري)', incoterm: 'شروط التسليم', destinationPort: 'ميناء الوصول', targetDelivery: 'موعد التسليم المستهدف',
      notes: 'ملاحظات المواصفات والتعبئة', submit: 'إرسال طلب RFQ', draftSaved: 'تم حفظ المسودة دون اتصال', offlineQueued: 'غير متصل — بانتظار المزامنة',
      successTitle: 'تم تسجيل الطلب بنجاح', reset: 'إرسال طلب آخر',
    },
    workspace: {
      title: 'مساحة العمل', overview: 'نظرة عامة', rfqs: 'إدارة RFQ', suppliers: 'الموردون', costing: 'حاسبة التكلفة',
      agents: 'وكلاء الذكاء الاصطناعي', automation: 'الموافقات والمهام', dataLayer: 'بيانات Zero-SQL', backToSite: 'الموقع العام', installApp: 'تثبيت التطبيق',
    },
  },
  es: {
    nav: { commodities: 'Materias', about: 'Nosotros', tradeMap: 'Comercio', workspace: 'Panel', requestQuote: 'Cotizar' },
    hero: {
      attribution: 'Una marca de PT. Tunas Bertumbuh Group',
      headline: 'Comercio global estructurado de materias primas de origen indonesio.',
      subheadline: 'Abastecimiento directo, control de calidad, cálculo EXW/FOB/CIF determinista y agentes de IA con aprobación humana.',
      primaryCta: 'Solicitar Cotización',
      secondaryCta: 'Abrir Espacio de Trabajo',
      toggle2d: 'Mapa 2D',
      toggle3d: 'Globo 3D',
      originLabel: 'Origen · Monte Muria, Java Central',
    },
    sections: {
      catalogTitle: 'Portafolio de Exportación',
      catalogSubtitle: 'Productos agrícolas, derivados de coco y briquetas energéticas trazables para compradores B2B.',
      allCommodities: 'Todos', viewSpecs: 'Ver Especificaciones', tradeTitle: 'Corredores Comerciales',
      tradeSubtitle: 'Coordinación de contenedores desde Java y Sulawesi hacia los principales puertos internacionales.',
      aboutTitle: 'Gobernanza y Comercio Físico',
      aboutBody: 'COMOVIA integra proveedores verificados, arquitectura Zero-SQL, costos deterministas y control humano obligatorio.',
      rfqTitle: 'Consulta de Comprador y RFQ',
      rfqSubtitle: 'Envíe especificaciones, volumen e Incoterm. Borradores guardados sin conexión en IndexedDB.',
      footerTagline: 'Una marca de PT. Tunas Bertumbuh Group · Indonesia', demoNote: 'Entorno de demostración con datos de ejemplo.',
    },
    rfq: {
      company: 'Empresa', contact: 'Contacto', email: 'Correo Comercial', phone: 'Teléfono / WhatsApp', country: 'País Destino',
      commodity: 'Producto', quantity: 'Volumen (TM)', incoterm: 'Incoterm', destinationPort: 'Puerto Destino', targetDelivery: 'Entrega Objetivo',
      notes: 'Notas de Especificación', submit: 'Enviar RFQ', draftSaved: 'Borrador guardado', offlineQueued: 'Sin conexión — en cola',
      successTitle: 'RFQ Registrado', reset: 'Nueva Consulta',
    },
    workspace: {
      title: 'Espacio de Trabajo', overview: 'Resumen', rfqs: 'RFQs', suppliers: 'Proveedores', costing: 'Costeo',
      agents: 'Agentes IA', automation: 'Aprobaciones', dataLayer: 'Datos Zero-SQL', backToSite: 'Sitio Público', installApp: 'Instalar App',
    },
  },
  fr: {
    nav: { commodities: 'Produits', about: 'À propos', tradeMap: 'Flux', workspace: 'Espace', requestQuote: 'Devis' },
    hero: {
      attribution: 'Une marque de PT. Tunas Bertumbuh Group',
      headline: 'Négoce mondial structuré pour les matières premières d’Indonésie.',
      subheadline: 'Approvisionnement direct, contrôle qualité, chiffrage EXW/FOB/CIF déterministe et IA sous validation humaine.',
      primaryCta: 'Demander un Devis', secondaryCta: 'Ouvrir l’Espace Métier', toggle2d: 'Carte 2D', toggle3d: 'Globe 3D',
      originLabel: 'Origine · Mont Muria, Java Central',
    },
    sections: {
      catalogTitle: 'Catalogue d’Exportation', catalogSubtitle: 'Produits agricoles, dérivés de noix de coco et briquettes traçables pour le B2B.',
      allCommodities: 'Tous', viewSpecs: 'Voir Fiche', tradeTitle: 'Corridors Maritimes',
      tradeSubtitle: 'Expéditions conteneurisées depuis les principaux ports indonésiens.',
      aboutTitle: 'Gouvernance et Négoce Réel', aboutBody: 'COMOVIA associe filières auditées, architecture Zero-SQL et validation humaine obligatoire.',
      rfqTitle: 'Demande Acheteur (RFQ)', rfqSubtitle: 'Indiquez vos spécifications, volumes et Incoterms. Brouillons hors ligne via IndexedDB.',
      footerTagline: 'Une marque de PT. Tunas Bertumbuh Group · Indonésie', demoNote: 'Environnement de démonstration avec données fictives.',
    },
    rfq: {
      company: 'Société', contact: 'Contact', email: 'Email Professionnel', phone: 'Téléphone / WhatsApp', country: 'Pays',
      commodity: 'Produit', quantity: 'Volume (TM)', incoterm: 'Incoterm', destinationPort: 'Port de Destination', targetDelivery: 'Livraison Cible',
      notes: 'Notes Techniques', submit: 'Envoyer RFQ', draftSaved: 'Brouillon enregistré', offlineQueued: 'Hors ligne — en file',
      successTitle: 'RFQ Enregistré', reset: 'Nouvelle Demande',
    },
    workspace: {
      title: 'Espace Métier', overview: 'Aperçu', rfqs: 'RFQs', suppliers: 'Fournisseurs', costing: 'Calcul Coûts',
      agents: 'Agents IA', automation: 'Approbations', dataLayer: 'Données Zero-SQL', backToSite: 'Site Public', installApp: 'Installer',
    },
  },
  ja: {
    nav: { commodities: '取扱商品', about: '会社概要', tradeMap: '貿易航路', workspace: '管理画面', requestQuote: '見積依頼' },
    hero: {
      attribution: 'PT. Tunas Bertumbuh Group ブランド',
      headline: 'インドネシア原産コモディティのための構造化グローバル貿易基盤。',
      subheadline: '産地直送調達、品質検証、決定論的 EXW/FOB/CIF 原価計算、人間の承認を必須とする AI ワークフロー。',
      primaryCta: '見積もり依頼 (RFQ)', secondaryCta: 'ワークスペースを開く', toggle2d: '2D 地図', toggle3d: '3D 地球儀',
      originLabel: '原産地拠点 · 中部ジャワ ムリア山',
    },
    sections: {
      catalogTitle: '輸出商品ポートフォリオ', catalogSubtitle: 'トレーサビリティを備えた農産物・ココナッツ製品・椰子殻ブリケット。',
      allCommodities: 'すべて', viewSpecs: '仕様を見る', tradeTitle: 'グローバル貿易ルート',
      tradeSubtitle: 'スマラン、スラバヤ、ビトゥン、マカッサル港から世界主要港へ輸出。',
      aboutTitle: 'ガバナンスと実体貿易の融合', aboutBody: 'Zero-SQL 設計、確定原価エンジン、および必須の人間承認プロセスを備えた貿易エコシステムです。',
      rfqTitle: 'バイヤー問い合わせ (RFQ)', rfqSubtitle: '仕様・数量・貿易条件をご入力ください。下書きは IndexedDB に自動保存されます。',
      footerTagline: 'PT. Tunas Bertumbuh Group · インドネシア', demoNote: 'デモデータを使用した検証環境です。',
    },
    rfq: {
      company: '会社名', contact: '担当者名', email: 'メールアドレス', phone: '電話 / WhatsApp', country: '仕向国',
      commodity: '商品', quantity: '数量 (MT)', incoterm: 'インコタームズ', destinationPort: '荷揚港', targetDelivery: '希望納期',
      notes: '仕様・梱包メモ', submit: 'RFQ を送信', draftSaved: 'オフライン下書き保存済', offlineQueued: 'オフライン — 同期待ち',
      successTitle: 'RFQ を記録しました', reset: '別の問い合わせを送信',
    },
    workspace: {
      title: 'ワークスペース', overview: '概要', rfqs: 'RFQ 管理', suppliers: '仕入先', costing: '原価計算',
      agents: 'AI エージェント', automation: '承認・自動化', dataLayer: 'Zero-SQL 構成', backToSite: '公開サイト', installApp: 'アプリ導入',
    },
  },
  de: {
    nav: { commodities: 'Rohstoffe', about: 'Über uns', tradeMap: 'Handel', workspace: 'Workspace', requestQuote: 'Angebot' },
    hero: {
      attribution: 'Eine Marke von PT. Tunas Bertumbuh Group',
      headline: 'Strukturierter globaler Handel für indonesische Ursprungsrohstoffe.',
      subheadline: 'Direkte Beschaffung, Qualitätsprüfung, deterministische EXW/FOB/CIF-Kalkulation und menschlich geprüfte KI-Prozesse.',
      primaryCta: 'Angebot anfordern', secondaryCta: 'Workspace öffnen', toggle2d: '2D Karte', toggle3d: '3D Globus',
      originLabel: 'Herkunft · Berg Muria, Zentraljava',
    },
    sections: {
      catalogTitle: 'Export-Portfolio', catalogSubtitle: 'Rückverfolgbare Agrar-, Kokos- und Energieprodukte für den internationalen B2B-Handel.',
      allCommodities: 'Alle', viewSpecs: 'Spezifikationen', tradeTitle: 'Globale Handelsrouten',
      tradeSubtitle: 'Containerlogistik von Zentraljava und Sulawesi zu internationalen Zielhäfen.',
      aboutTitle: 'Governance trifft physischen Handel', aboutBody: 'COMOVIA verbindet geprüfte Lieferanten mit Zero-SQL-Architektur und verbindlicher menschlicher Freigabe.',
      rfqTitle: 'Käuferanfrage & RFQ', rfqSubtitle: 'Senden Sie Spezifikation, Menge und Incoterm. Entwürfe werden offline gespeichert.',
      footerTagline: 'Eine Marke von PT. Tunas Bertumbuh Group · Indonesien', demoNote: 'Demoumgebung mit gekennzeichneten Beispieldaten.',
    },
    rfq: {
      company: 'Unternehmen', contact: 'Ansprechpartner', email: 'Geschäftliche E-Mail', phone: 'Telefon / WhatsApp', country: 'Zielland',
      commodity: 'Rohstoff', quantity: 'Menge (MT)', incoterm: 'Incoterm', destinationPort: 'Zielhafen', targetDelivery: 'Zieltermin',
      notes: 'Spezifikationsnotizen', submit: 'RFQ absenden', draftSaved: 'Entwurf offline gespeichert', offlineQueued: 'Offline — Synchronisation ausstehend',
      successTitle: 'RFQ erfasst', reset: 'Weitere Anfrage',
    },
    workspace: {
      title: 'Business Workspace', overview: 'Übersicht', rfqs: 'RFQs', suppliers: 'Lieferanten', costing: 'Kalkulation',
      agents: 'KI-Agenten', automation: 'Freigaben', dataLayer: 'Zero-SQL Daten', backToSite: 'Website', installApp: 'App installieren',
    },
  },
  hi: {
    nav: { commodities: 'कमोडिटी', about: 'परिचय', tradeMap: 'वैश्विक व्यापार', workspace: 'कार्यक्षेत्र', requestQuote: 'कोटेशन' },
    hero: {
      attribution: 'PT. Tunas Bertumbuh Group का ब्रांड',
      headline: 'इंडोनेशियाई मूल वस्तुओं के लिए संरचित वैश्विक व्यापार मंच।',
      subheadline: 'प्रत्यक्ष सोर्सिंग, गुणवत्ता जांच, सटीक EXW/FOB/CIF लागत गणना और मानव-अनुमोदित AI कार्यप्रवाह।',
      primaryCta: 'कोटेशन अनुरोध करें', secondaryCta: 'बिजनेस वर्कस्पेस खोलें', toggle2d: '2D मानचित्र', toggle3d: '3D ग्लोब',
      originLabel: 'उद्गम केंद्र · माउंट मुरिया, मध्य जावा',
    },
    sections: {
      catalogTitle: 'निर्यात कमोडिटी पोर्टफोलियो', catalogSubtitle: 'अंतरराष्ट्रीय B2B व्यापार के लिए ट्रेस करने योग्य कृषि व औद्योगिक उत्पाद।',
      allCommodities: 'सभी', viewSpecs: 'विवरण देखें', tradeTitle: 'वैश्विक व्यापार मार्ग',
      tradeSubtitle: 'इंडोनेशियाई बंदरगाहों से दुनिया भर के प्रमुख केंद्रों तक कंटेनर शिपमेंट।',
      aboutTitle: 'सुशासन और वास्तविक व्यापार', aboutBody: 'COMOVIA सत्यापित आपूर्ति श्रृंखला, Zero-SQL डेटा सिस्टम और अनिवार्य मानव अनुमोदन को जोड़ता है।',
      rfqTitle: 'खरीदार पूछताछ और RFQ', rfqSubtitle: 'मात्रा, विनिर्देश और Incoterm दर्ज करें। ड्राफ्ट IndexedDB में ऑफ़लाइन सहेजे जाते हैं।',
      footerTagline: 'PT. Tunas Bertumbuh Group · इंडोनेशिया', demoNote: 'डेमो डेटा के साथ प्रदर्शन वातावरण।',
    },
    rfq: {
      company: 'कंपनी का नाम', contact: 'संपर्क व्यक्ति', email: 'व्यावसायिक ईमेल', phone: 'फ़ोन / WhatsApp', country: 'देश',
      commodity: 'वस्तु', quantity: 'मात्रा (MT)', incoterm: 'Incoterm', destinationPort: 'गंतव्य बंदरगाह', targetDelivery: 'लक्षित डिलीवरी',
      notes: 'अतिरिक्त विवरण', submit: 'RFQ सबमिट करें', draftSaved: 'ड्राफ्ट ऑफ़लाइन सहेजा गया', offlineQueued: 'ऑफ़लाइन — सिंक कतार में',
      successTitle: 'RFQ दर्ज हो गया', reset: 'नई पूछताछ',
    },
    workspace: {
      title: 'बिजनेस वर्कस्पेस', overview: 'सारांश', rfqs: 'RFQ प्रबंधन', suppliers: 'आपूर्तिकर्ता', costing: 'लागत कैलकुलेटर',
      agents: 'AI एजेंट', automation: 'अनुमोदन', dataLayer: 'Zero-SQL डेटा', backToSite: 'सार्वजनिक साइट', installApp: 'ऐप इंस्टॉल करें',
    },
  },
  pt: {
    nav: { commodities: 'Produtos', about: 'Sobre', tradeMap: 'Rotas', workspace: 'Painel', requestQuote: 'Cotação' },
    hero: {
      attribution: 'Uma marca do PT. Tunas Bertumbuh Group',
      headline: 'Comércio global estruturado de commodities de origem indonésia.',
      subheadline: 'Fornecimento direto, controle de qualidade, cálculo determinístico EXW/FOB/CIF e IA com aprovação humana.',
      primaryCta: 'Solicitar Cotação', secondaryCta: 'Abrir Workspace', toggle2d: 'Mapa 2D', toggle3d: 'Globo 3D',
      originLabel: 'Origem · Monte Muria, Java Central',
    },
    sections: {
      catalogTitle: 'Portfólio de Exportação', catalogSubtitle: 'Produtos agrícolas, derivados de coco e briquetes rastreáveis para B2B.',
      allCommodities: 'Todos', viewSpecs: 'Ver Especificações', tradeTitle: 'Corredores Globais',
      tradeSubtitle: 'Embarques em contêiner dos portos indonésios para destinos internacionais.',
      aboutTitle: 'Governança e Comércio Real', aboutBody: 'COMOVIA integra fornecedores auditados, Zero-SQL e aprovação humana obrigatória.',
      rfqTitle: 'Consulta de Comprador (RFQ)', rfqSubtitle: 'Envie especificações e Incoterm. Rascunhos salvos offline no IndexedDB.',
      footerTagline: 'Uma marca do PT. Tunas Bertumbuh Group · Indonésia', demoNote: 'Ambiente de demonstração com dados fictícios.',
    },
    rfq: {
      company: 'Empresa', contact: 'Contato', email: 'Email Corporativo', phone: 'Telefone / WhatsApp', country: 'País',
      commodity: 'Commodity', quantity: 'Volume (TM)', incoterm: 'Incoterm', destinationPort: 'Porto Destino', targetDelivery: 'Entrega Alvo',
      notes: 'Notas', submit: 'Enviar RFQ', draftSaved: 'Rascunho salvo offline', offlineQueued: 'Offline — na fila',
      successTitle: 'RFQ Registrado', reset: 'Nova Consulta',
    },
    workspace: {
      title: 'Workspace', overview: 'Resumo', rfqs: 'RFQs', suppliers: 'Fornecedores', costing: 'Custos',
      agents: 'Agentes IA', automation: 'Aprovações', dataLayer: 'Dados Zero-SQL', backToSite: 'Site Público', installApp: 'Instalar App',
    },
  },
  ko: {
    nav: { commodities: '취급 품목', about: '소개', tradeMap: '무역 항로', workspace: '워크스페이스', requestQuote: '견적 요청' },
    hero: {
      attribution: 'PT. Tunas Bertumbuh Group 브랜드',
      headline: '인도네시아 원산지 원자재를 위한 구조화된 글로벌 무역 생태계.',
      subheadline: '산지 직소싱, 품질 검증, 결정론적 EXW/FOB/CIF 원가 계산 및 인간 승인 기반 AI 워크플로우.',
      primaryCta: '견적 문의 (RFQ)', secondaryCta: '비즈니스 워크스페이스', toggle2d: '2D 지도', toggle3d: '3D 지구본',
      originLabel: '원산지 허브 · 중부 자바 무리아 산',
    },
    sections: {
      catalogTitle: '수출 상품 포트폴리오', catalogSubtitle: '글로벌 B2B 바이어를 위한 추적 가능한 농산물 및 코코넛·브리켓 제품.',
      allCommodities: '전체', viewSpecs: '상세 사양', tradeTitle: '글로벌 무역 회랑',
      tradeSubtitle: '인도네시아 주요 항구에서 유럽·중동·아시아로 컨테이너 선적 지원.',
      aboutTitle: '거버넌스와 실물 무역의 결합', aboutBody: '검증된 공급망, Zero-SQL 구조, 필수 인간 승인 절차를 통합했습니다.',
      rfqTitle: '바이어 문의 및 RFQ', rfqSubtitle: '규격, 물량, 인코텀즈를 입력하세요. 초안은 오프라인으로 자동 저장됩니다.',
      footerTagline: 'PT. Tunas Bertumbuh Group · 인도네시아', demoNote: '데모 데이터가 포함된 시연 환경입니다.',
    },
    rfq: {
      company: '회사명', contact: '담당자', email: '비즈니스 이메일', phone: '전화 / WhatsApp', country: '도착 국가',
      commodity: '품목', quantity: '수량 (MT)', incoterm: '인코텀즈', destinationPort: '도착 항구', targetDelivery: '희망 납기',
      notes: '규격 및 포장 메모', submit: 'RFQ 제출', draftSaved: '오프라인 임시저장됨', offlineQueued: '오프라인 — 동기화 대기',
      successTitle: 'RFQ 접수 완료', reset: '새 문의 작성',
    },
    workspace: {
      title: '워크스페이스', overview: '개요', rfqs: 'RFQ 관리', suppliers: '공급업체', costing: '원가 계산기',
      agents: 'AI 에이전트', automation: '승인 및 자동화', dataLayer: 'Zero-SQL 데이터', backToSite: '공개 사이트', installApp: '앱 설치',
    },
  },
  ru: {
    nav: { commodities: 'Товары', about: 'О нас', tradeMap: 'Маршруты', workspace: 'Кабинет', requestQuote: 'Запрос' },
    hero: {
      attribution: 'Бренд PT. Tunas Bertumbuh Group',
      headline: 'Структурированная глобальная торговля сырьём из Индонезии.',
      subheadline: 'Прямые поставки, контроль качества, детерминированный расчёт EXW/FOB/CIF и ИИ-процессы с обязательным одобрением человека.',
      primaryCta: 'Запросить расчёт', secondaryCta: 'Открыть рабочий кабинет', toggle2d: 'Карта 2D', toggle3d: 'Глобус 3D',
      originLabel: 'Узел происхождения · гора Муриа, Центральная Ява',
    },
    sections: {
      catalogTitle: 'Экспортный портфель', catalogSubtitle: 'Прослеживаемые агротовары, продукты кокоса и угольные брикеты для B2B.',
      allCommodities: 'Все', viewSpecs: 'Спецификация', tradeTitle: 'Торговые коридоры',
      tradeSubtitle: 'Контейнерные отгрузки из портов Центральной Явы и Сулавеси.',
      aboutTitle: 'Контроль и реальная торговля', aboutBody: 'COMOVIA объединяет проверенных поставщиков, Zero-SQL и обязательное согласование человеком.',
      rfqTitle: 'Запрос покупателя (RFQ)', rfqSubtitle: 'Укажите спецификацию, объём и Incoterm. Черновики сохраняются офлайн.',
      footerTagline: 'Бренд PT. Tunas Bertumbuh Group · Индонезия', demoNote: 'Демонстрационная среда с тестовыми данными.',
    },
    rfq: {
      company: 'Компания', contact: 'Контактное лицо', email: 'Деловой email', phone: 'Телефон / WhatsApp', country: 'Страна',
      commodity: 'Товар', quantity: 'Объём (MT)', incoterm: 'Incoterm', destinationPort: 'Порт назначения', targetDelivery: 'Срок поставки',
      notes: 'Примечания', submit: 'Отправить RFQ', draftSaved: 'Черновик сохранён офлайн', offlineQueued: 'Офлайн — в очереди синхронизации',
      successTitle: 'RFQ зарегистрирован', reset: 'Новый запрос',
    },
    workspace: {
      title: 'Рабочий кабинет', overview: 'Обзор', rfqs: 'Запросы RFQ', suppliers: 'Поставщики', costing: 'Себестоимость',
      agents: 'ИИ-агенты', automation: 'Одобрения', dataLayer: 'Zero-SQL данные', backToSite: 'Публичный сайт', installApp: 'Установить',
    },
  },
};
