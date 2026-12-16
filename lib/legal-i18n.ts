// lib/legal-i18n.ts
// Localized legal texts (EN, FR, AR, ES) covering Zero-Knowledge Disclaimers,
// Moroccan Law 09-08 (CNDP), EU GDPR, Mentions Légales, Signup Consent, and A4 Kit notice.

import type { Locale } from "./i18n";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDictionary {
  lastUpdated: string;
  counselNotice: string;
  footer: {
    terms: string;
    privacy: string;
    disclaimer: string;
    legalNotice: string;
    tagline: string;
  };
  signupConsent: {
    prefix: string;
    termsLink: string;
    andWord: string;
    privacyLink: string;
    suffix: string;
    requiredError: string;
  };
  kitLegalLine: string;
  termsPage: {
    title: string;
    subtitle: string;
    sections: LegalSection[];
  };
  privacyPage: {
    title: string;
    subtitle: string;
    sections: LegalSection[];
  };
  legalNoticePage: {
    title: string;
    subtitle: string;
    sections: LegalSection[];
  };
}

export const LEGAL_I18N: Record<Locale, LegalDictionary> = {
  en: {
    lastUpdated: "Last updated: December 16, 2026 · Version 1.0",
    counselNotice:
      "Notice: These legal documents provide a structured operational baseline for a Zero-Knowledge service. Before commercial launch, have a qualified legal professional review them and fill in your official operator details.",
    footer: {
      terms: "Terms of Use",
      privacy: "Privacy Policy",
      disclaimer: "Disclaimer",
      legalNotice: "Legal Notice",
      tagline:
        "Zero-Knowledge browser encryption (AES-256-GCM). Technical recovery tool only — not a legal will.",
    },
    signupConsent: {
      prefix: "I have read and accept the ",
      termsLink: "Terms of Use & Disclaimer",
      andWord: " and the ",
      privacyLink: "Privacy Policy",
      suffix:
        ", and I understand that losing my Master Password and printed Emergency Key results in permanent data loss.",
      requiredError:
        "You must accept the Terms of Use and Privacy Policy before creating an account.",
    },
    kitLegalLine:
      "Legal Notice: This sheet is a technical assistance tool only — it is NOT a legal will, power of attorney, or proof of inheritance rights.",
    termsPage: {
      title: "Terms of Use & Zero-Knowledge Disclaimer",
      subtitle:
        "Please read these terms carefully before creating a vault or designating a trusted contact.",
      sections: [
        {
          heading: "1. Zero-Knowledge Encryption & Permanent Loss of Access",
          paragraphs: [
            "All vault items are encrypted locally inside your browser using a randomly generated 256-bit Data Encryption Key (DEK) wrapped separately by your Master Password and your offline printed Emergency Key. The operator never receives, stores, or can recover your Master Password, your unencrypted Vault DEK, or your printed Emergency Key.",
            "If you lose both your Master Password and your printed Emergency Kit, your encrypted data cannot be recovered by anyone under any circumstances. You bear sole responsibility for memorizing your Master Password and safely storing your printed Emergency Kit.",
          ],
        },
        {
          heading: "2. Not a Legal Will, Power of Attorney, or Estate Document",
          paragraphs: [
            "Designating a Trusted Contact and enabling time-delayed emergency access is strictly a technical organization and continuity mechanism. It does NOT constitute a legal will, testament, power of attorney, fiduciary appointment, or proof of inheritance rights under any jurisdiction.",
            "Technical access to encrypted recovery notes does not grant legal ownership or authorization over any financial, digital, or personal assets. Always consult a notary or qualified attorney for estate planning.",
          ],
        },
        {
          heading: "3. Trusted Contact Selection & Personal or Family Disputes",
          paragraphs: [
            "You are solely responsible for choosing trustworthy contacts, configuring an appropriate safety waiting period (1 to 30 days), keeping your contact list up to date (for example, after a change in personal or professional relationships), and responding promptly to emergency alert emails.",
            "The operator disclaims all liability for misuse of decrypted information by a Trusted Contact, unauthorized access resulting from an outdated contact list, or any personal, familial, or commercial dispute arising from vault access.",
          ],
        },
        {
          heading: "4. Service Provided 'As-Is' & Limitation of Liability",
          paragraphs: [
            "This service is provided on an 'AS-IS' and 'AS-AVAILABLE' basis without warranties of uninterrupted availability, error-free operation, or immunity from third-party hosting outages. You are strongly encouraged to maintain an independent offline backup of your critical recovery keys.",
            "To the maximum extent permitted by applicable law, the operator shall not be liable for any indirect, incidental, consequential, or punitive damages, including loss of funds, accounts, or digital assets, and aggregate liability shall not exceed the amount you paid for the service in the preceding 12 months (or $0 for free accounts).",
          ],
        },
        {
          heading: "5. Compliance with Third-Party Platform Terms",
          paragraphs: [
            "Storing or sharing account credentials, recovery keys, or 2FA backup codes with a third party may violate the terms of service of certain banks, cloud providers, or online services. You are solely responsible for verifying compliance with each third-party provider's terms before storing or granting emergency access to their credentials.",
          ],
        },
      ],
    },
    privacyPage: {
      title: "Privacy Policy & Personal Data Protection",
      subtitle:
        "Transparent disclosure of local Zero-Knowledge encryption versus server-side metadata, Moroccan Law 09-08 (CNDP), and EU GDPR.",
      sections: [
        {
          heading: "1. What Is Encrypted Locally vs. Stored as Metadata",
          paragraphs: [
            "Encrypted strictly on your device (unreadable by the server): all recovery keys, 2FA backup codes, wallet seed phrases, account maps, and notes inside vault_items, as well as the wrapped Vault DEK bundles inside vault_key_bundles.",
            "Stored as operational metadata on the server: your account email address, authentication logs, the name and email address of each Trusted Contact you designate, the configured wait period (1–30 days), emergency access request timestamps and statuses, and a non-reversible 4-byte SHA-256 fingerprint of your active paper key.",
          ],
        },
        {
          heading: "2. Technical Sub-Processors & Hosting",
          paragraphs: [
            "To operate the service reliably, limited technical infrastructure providers process operational metadata: Vercel Inc. (web hosting and edge delivery), Supabase Inc. (PostgreSQL database and user authentication), and Resend Inc. (transactional emergency alert emails). None of these providers ever receive your unencrypted vault contents or Master Password.",
          ],
        },
        {
          heading: "3. Data Retention & Permanent Account Deletion",
          paragraphs: [
            "Operational metadata and encrypted blobs are retained only while your account remains active. You may delete individual vault items or trusted contacts at any time from inside your vault. Upon permanent account deletion, all associated key bundles, encrypted items, trusted contacts, and emergency requests are permanently erased via cascading database deletion.",
          ],
        },
        {
          heading: "4. Morocco — Law No. 09-08 (CNDP)",
          paragraphs: [
            "For users located in Morocco or when operated from Morocco, the processing of account emails and trusted contact details is governed by Moroccan Law No. 09-08 relating to the protection of individuals with regard to the processing of personal data.",
            "In accordance with Law No. 09-08, you have the right to access, rectify, and object to or request deletion of your personal data by contacting the operator. Prior to formal public or commercial launch in Morocco, any required declaration or authorization with the CNDP (Commission Nationale de contrôle de la protection des Données à caractère Personnel) will be completed and its reference number published in the Legal Notice.",
          ],
        },
        {
          heading: "5. European Union — GDPR Rights & Trusted Contact Data",
          paragraphs: [
            "For users in the European Economic Area (EEA), personal metadata is processed under Article 6(1)(b) (performance of the service you requested) and Article 6(1)(a) (explicit consent at sign-up). You have the right to access, rectify, erase ('right to be forgotten'), restrict processing, and export your data.",
            "By adding a Trusted Contact's email address, you confirm that you have a legitimate personal or professional basis to designate them and agree to inform them that their email is stored solely for emergency access verification and notifications. A Trusted Contact may request removal of their email address at any time.",
          ],
        },
      ],
    },
    legalNoticePage: {
      title: "Legal Notice (Mentions Légales)",
      subtitle:
        "Operator identification, hosting providers, and open-source transparency.",
      sections: [
        {
          heading: "1. Service Publisher / Operator",
          paragraphs: [
            "Project Name: Emergency Key Vault (open-source Zero-Knowledge web application).",
            "Operator / Publisher: [Replace with your full legal name or company name, address, and registration number before commercial launch].",
            "Contact & Data Protection Email: [Replace with your dedicated contact/privacy email, e.g., privacy@your-domain.com].",
          ],
        },
        {
          heading: "2. Hosting & Infrastructure Providers",
          paragraphs: [
            "Web Application Hosting: Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA (https://vercel.com).",
            "Database & Authentication: Supabase Inc. (PostgreSQL cloud infrastructure, https://supabase.com).",
            "Transactional Email Delivery: Resend Inc. (https://resend.com).",
          ],
        },
        {
          heading: "3. Open-Source Verification & Security Disclosure",
          paragraphs: [
            "The client-side encryption implementation (Web Crypto API AES-256-GCM Dual-Wrapped DEK) and database security schema are publicly auditable at: https://github.com/ellaatigue-ops/family-emergency-vault.",
            "CNDP Reference (Morocco — Law 09-08): [To be completed upon formal CNDP declaration prior to commercial launch].",
          ],
        },
      ],
    },
  },
  fr: {
    lastUpdated: "Dernière mise à jour : 16 décembre 2026 · Version 1.0",
    counselNotice:
      "Avertissement : ces textes constituent une base opérationnelle structurée pour un service Zero-Knowledge. Avant tout lancement commercial, faites-les valider par un juriste et complétez les coordonnées officielles de l'éditeur.",
    footer: {
      terms: "Conditions d'utilisation",
      privacy: "Confidentialité",
      disclaimer: "Avertissement",
      legalNotice: "Mentions légales",
      tagline:
        "Chiffrement local Zero-Knowledge (AES-256-GCM). Outil technique uniquement — ne constitue pas un testament.",
    },
    signupConsent: {
      prefix: "J'ai lu et j'accepte les ",
      termsLink: "Conditions d'utilisation et l'Avertissement",
      andWord: " ainsi que la ",
      privacyLink: "Politique de confidentialité",
      suffix:
        ", et je comprends que la perte de mon mot de passe maître et de ma fiche d'urgence entraîne une perte définitive de mes données.",
      requiredError:
        "Vous devez accepter les Conditions d'utilisation et la Politique de confidentialité pour créer un compte.",
    },
    kitLegalLine:
      "Mention légale : cette feuille est un outil technique d'assistance uniquement — elle ne constitue PAS un testament, une procuration ni un titre successoral.",
    termsPage: {
      title: "Conditions d'utilisation et Clause de non-responsabilité",
      subtitle:
        "Veuillez lire attentivement ces conditions avant de créer un coffre ou de désigner un contact de confiance.",
      sections: [
        {
          heading: "1. Chiffrement Zero-Knowledge et perte définitive d'accès",
          paragraphs: [
            "Tous les éléments du coffre sont chiffrés localement dans votre navigateur via une clé DEK aléatoire 256 bits protégée séparément par votre mot de passe maître et votre clé d'urgence papier hors ligne. L'éditeur ne possède aucune copie de votre mot de passe maître ni de votre clé papier.",
            "En cas de perte simultanée du mot de passe maître et de la fiche d'urgence imprimée, aucune récupération n'est techniquement possible. L'éditeur décline toute responsabilité en cas de perte définitive des données.",
          ],
        },
        {
          heading: "2. Ni testament, ni procuration, ni acte juridique",
          paragraphs: [
            "La désignation d'un « contact de confiance » et l'accès différé en cas d'urgence constituent exclusivement un dispositif technique d'organisation. Ils ne remplacent en aucun cas un testament légal, une procuration officielle, ni ne confèrent un droit successoral.",
            "L'accès technique à des clés de récupération ne vaut pas transfert de propriété juridique. Consultez un notaire ou un avocat pour toute démarche successorale.",
          ],
        },
        {
          heading: "3. Choix des contacts de confiance et litiges privés",
          paragraphs: [
            "Vous êtes seul responsable du choix de vos contacts de confiance, du réglage du délai de sécurité (1 à 30 jours), de la mise à jour de votre liste (notamment en cas de séparation ou de différend) et de votre réactivité aux e-mails d'alerte.",
            "L'éditeur décline toute responsabilité en cas d'abus commis par un contact de confiance ou de litige familial, personnel ou professionnel lié à l'accès au coffre.",
          ],
        },
        {
          heading: "4. Service fourni « en l'état » et limitation de responsabilité",
          paragraphs: [
            "Le service est fourni « tel quel » (As-Is) sans garantie absolue contre les pannes techniques ou interruptions d'hébergement. Il vous est vivement conseillé de conserver une copie de secours indépendante hors ligne.",
            "Dans toute la mesure permise par la loi, la responsabilité de l'éditeur ne saurait excéder le montant effectivement payé au cours des 12 derniers mois (ou 0 € pour les comptes gratuits), à l'exclusion de tout dommage indirect.",
          ],
        },
        {
          heading: "5. Respect des conditions des plateformes tierces",
          paragraphs: [
            "Le partage d'identifiants ou de codes de récupération avec un tiers peut contrevenir aux conditions générales de certaines banques ou services en ligne. Vous assumez l'entière responsabilité du respect des règles propres à chaque prestataire tiers.",
          ],
        },
      ],
    },
    privacyPage: {
      title: "Politique de confidentialité et protection des données",
      subtitle:
        "Transparence sur le chiffrement local, les métadonnées serveur, la Loi marocaine 09-08 (CNDP) et le RGPD européen.",
      sections: [
        {
          heading: "1. Données chiffrées localement vs métadonnées serveur",
          paragraphs: [
            "Chiffré exclusivement sur votre appareil (illisible par le serveur) : vos clés de récupération, codes de secours 2FA, phrases de récupération, cartes de comptes et notes, ainsi que les enveloppes chiffrées de la clé DEK.",
            "Conservé comme métadonnées techniques sur le serveur : votre adresse e-mail de compte, le nom et l'e-mail des contacts de confiance désignés, le délai d'attente (1–30 jours), les dates et statuts des demandes d'urgence, et l'empreinte SHA-256 non réversible de la clé papier.",
          ],
        },
        {
          heading: "2. Sous-traitants techniques et hébergement",
          paragraphs: [
            "Les métadonnées techniques sont traitées via des prestataires spécialisés : Vercel Inc. (hébergement web), Supabase Inc. (base de données PostgreSQL et authentification) et Resend Inc. (envoi des alertes e-mail d'urgence). Aucun de ces prestataires n'a accès à vos données en clair ni à votre mot de passe maître.",
          ],
        },
        {
          heading: "3. Durée de conservation et suppression définitive",
          paragraphs: [
            "Vos données chiffrées et métadonnées sont conservées tant que votre compte est actif. Vous pouvez supprimer tout élément ou contact de confiance à tout moment, et demander la suppression définitive de votre compte (entraînant l'effacement en cascade de toutes les tables liées).",
          ],
        },
        {
          heading: "4. Maroc — Loi n° 09-08 (CNDP)",
          paragraphs: [
            "Si le service est exploité depuis le Maroc ou s'adresse à des utilisateurs au Maroc, le traitement des adresses e-mail et coordonnées de contacts de confiance est soumis à la loi marocaine n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel.",
            "Conformément à la loi 09-08, vous disposez des droits d'accès, de rectification et d'opposition/suppression auprès de l'éditeur. Avant tout lancement officiel ou commercial au Maroc, la déclaration ou demande d'autorisation requise auprès de la CNDP sera effectuée et son récépissé publié dans les Mentions légales.",
          ],
        },
        {
          heading: "5. Union européenne — Conformité RGPD (GDPR)",
          paragraphs: [
            "Pour les utilisateurs situés dans l'EEE, le traitement des métadonnées repose sur l'exécution du service demandé (art. 6.1.b) et votre consentement explicite (art. 6.1.a). Vous bénéficiez des droits d'accès, de rectification, d'effacement, de limitation et de portabilité.",
            "En renseignant l'e-mail d'un contact de confiance, vous confirmez disposer d'une base légitime et vous engagez à l'informer que son e-mail est utilisé uniquement pour les alertes et l'accès d'urgence. Tout contact de confiance peut demander la suppression de son adresse à tout moment.",
          ],
        },
      ],
    },
    legalNoticePage: {
      title: "Mentions légales",
      subtitle:
        "Identification de l'éditeur, hébergeurs et transparence du code source.",
      sections: [
        {
          heading: "1. Éditeur du service",
          paragraphs: [
            "Nom du projet : Coffre Clés d'Urgence (application web Zero-Knowledge open-source).",
            "Éditeur / Responsable de publication : [À compléter avec votre nom complet ou raison sociale, adresse et immatriculation avant le lancement commercial].",
            "Contact et protection des données : [À compléter, ex. : privacy@votre-domaine.com].",
          ],
        },
        {
          heading: "2. Hébergement et infrastructure",
          paragraphs: [
            "Hébergement web : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (https://vercel.com).",
            "Base de données et authentification : Supabase Inc. (https://supabase.com).",
            "Envoi d'e-mails transactionnels : Resend Inc. (https://resend.com).",
          ],
        },
        {
          heading: "3. Code source ouvert et référence CNDP",
          paragraphs: [
            "Le code de chiffrement côté client (Web Crypto API AES-256-GCM) et le schéma de sécurité sont librement auditables sur : https://github.com/ellaatigue-ops/family-emergency-vault.",
            "Référence CNDP (Loi 09-08) : [À renseigner après déclaration officielle auprès de la CNDP avant l'ouverture commerciale].",
          ],
        },
      ],
    },
  },
  ar: {
    lastUpdated: "آخر تحديث: 16 ديسمبر 2026 · الإصدار 1.0",
    counselNotice:
      "تنبيه مهم: تمثّل هذه النصوص أساساً قانونياً وتنظيمياً متكاملاً لخدمة تعمل بالمعرفة الصفرية (Zero-Knowledge). قبل الإطلاق التجاري الرسمي، يُنصح بمراجعتها مع مستشار قانوني واستكمال البيانات الرسمية للمُشغّل.",
    footer: {
      terms: "شروط الاستخدام",
      privacy: "سياسة الخصوصية",
      disclaimer: "إخلاء المسؤولية",
      legalNotice: "البيانات القانونية",
      tagline:
        "تشفير محلي بالمعرفة الصفرية (AES-256-GCM). أداة تنظيمية تقنية فقط — وليست وصية قانونية.",
    },
    signupConsent: {
      prefix: "لقد قرأتُ وأوافق على ",
      termsLink: "شروط الاستخدام وإخلاء المسؤولية",
      andWord: " و",
      privacyLink: "سياسة الخصوصية",
      suffix:
        "، وأتفهم أن فقدان كلمة السر الرئيسية وبطاقة الطوارئ الورقية معاً يؤدي إلى فقدان البيانات بشكل دائم.",
      requiredError:
        "يجب الموافقة على شروط الاستخدام وسياسة الخصوصية قبل إنشاء الحساب.",
    },
    kitLegalLine:
      "تنبيه قانوني: هذه الورقة أداة تقنية مساعدة فقط — وليست وصية قانونية ولا وكالة رسمية ولا تثبت أي حق في الميراث.",
    termsPage: {
      title: "شروط الاستخدام وإخلاء المسؤولية (Zero-Knowledge)",
      subtitle:
        "يرجى قراءة هذه البنود بعناية قبل إنشاء خزنتك أو تعيين أي جهة اتصال موثوقة.",
      sections: [
        {
          heading: "1. التشفير المحلي وفقدان كلمة المرور والمفتاح الورقي",
          paragraphs: [
            "تُشفَّر جميع عناصر خزنتك محلياً داخل متصفحك فقط باستخدام مفتاح تشفير عشوائي (DEK 256-bit) مُغلَّف بشكل منفصل بكلمة السر الرئيسية وبمفتاح بطاقة الطوارئ الورقية. لا نملك أي نسخة من كلمة السر الرئيسية ولا من المفتاح الورقي، ولا يمكننا فك تشفير بياناتك أبداً.",
            "في حال فقدان كلمة السر الرئيسية وفقدان بطاقة الطوارئ الورقية معاً، يتعذر استعادة البيانات بشكل نهائي ولا يتحمل مشغّل الخدمة أي مسؤولية عن ذلك. تقع على عاتقك وحدك مسؤولية حفظ كلمة السر وتخزين البطاقة الورقية في مكان آمن.",
          ],
        },
        {
          heading: "2. ليست وصية ولا وكالة ولا وثيقة قانونية",
          paragraphs: [
            "إن إضافة «جهة اتصال موثوقة» وتفعيل الوصول التقني المؤجّل في حالات الطوارئ هو أداة تنظيمية تقنية فقط، ولا يعادل بأي حال من الأحوال وصية قانونية ولا وكالة رسمية ولا يثبت أي حق في الميراث أو التصرّف القانوني في الأصول.",
            "لا يمنح الوصول التقني إلى المفاتيح المحفوظة أي صفة قانونية أو ملكية؛ ولأغراض التخطيط القانوني أو الميراث يجب الرجوع دائماً إلى الموثّق أو المحامي المختص.",
          ],
        },
        {
          heading: "3. مسؤولية اختيار جهات الاتصال والنزاعات الشخصية أو العائلية",
          paragraphs: [
            "أنت وحدك المسؤول عن اختيار الأشخاص الموثوقين، وتحديد مهلة الأمان المناسبة (من يوم إلى 30 يوماً)، وتحديث قائمة الموثوقين فوراً عند تغيّر العلاقات الشخصية أو المهنية، ومراقبة رسائل التنبيه الإلكتروني.",
            "يخلي مشغّل الخدمة مسؤوليته بالكامل عن أي إساءة استخدام من جهة الاتصال الموثوقة أو أي نزاع عائلي أو شخصي أو مهني ينشأ عن الوصول إلى الخزنة.",
          ],
        },
        {
          heading: "4. تقديم الخدمة «كما هي» (As-Is) وتحديد المسؤولية",
          paragraphs: [
            "تُقدَّم الخدمة «كما هي» وحسب التوفر دون ضمان مطلق ضد الأعطال التقنية أو توقف مزوّدي الاستضافة. يُحثّ المستخدم بشدة على الاحتفاظ بنسخة احتياطية مستقلة وآمنة لمفاتيحه الحساسة.",
            "إلى أقصى حد يسمح به القانون، لا يتحمل المشغّل أي مسؤولية عن الأضرار غير المباشرة أو التبعية (بما فيها خسارة الحسابات أو الأصول الرقمية)، ولا يتجاوز سقف المسؤولية الإجمالية قيمة ما دفعه المستخدم مقابل الخدمة خلال الـ 12 شهراً السابقة (أو 0 دولار للحسابات المجانية).",
          ],
        },
        {
          heading: "5. الامتثال لشروط المنصات والبنوك الأخرى",
          paragraphs: [
            "قد تتعارض مشاركة رموز الاسترداد أو بيانات الدخول مع طرف ثالث مع شروط استخدام بعض البنوك أو الخدمات الإلكترونية. تقع مسؤولية التحقق من شروط تلك المنصات على المستخدم وحده قبل حفظ بياناتها أو مشاركتها عبر الوصول الطارئ.",
          ],
        },
      ],
    },
    privacyPage: {
      title: "سياسة الخصوصية وحماية المعطيات الشخصية",
      subtitle:
        "إفصاح شفاف حول التشفير المحلي مقابل البيانات الوصفية، القانون المغربي 09-08 (CNDP)، واللائحة الأوروبية GDPR.",
      sections: [
        {
          heading: "1. ما يُشفَّر محلياً مقابل ما يُخزَّن على الخادم (Metadata)",
          paragraphs: [
            "بيانات مشفّرة بالكامل داخل جهازك (لا يستطيع الخادم قراءتها): جميع مفاتيح الاسترداد، رموز 2FA، عبارات استرداد المحافظ، خرائط الحسابات، الملاحظات، وحزم تغليف مفتاح الخزنة (DEK).",
            "معطيات وصفية ضرورية لتشغيل الخدمة على الخادم: بريدك الإلكتروني للحساب، اسم وبريد كل جهة اتصال موثوقة تضيفها، مدة الانتظار الأمنية (1–30 يوماً)، تواريخ وحالات طلبات الوصول الطارئ، وبصمة غير قابلة للعكس (4 بايت SHA-256) للمفتاح الورقي.",
          ],
        },
        {
          heading: "2. المزوّدون التقنيون والاستضافة",
          paragraphs: [
            "تعتمد الخدمة في بنيتها التحتية على مزوّدين تقنيين موثوقين: Vercel (استضافة تطبيق الويب)، Supabase (قاعدة بيانات PostgreSQL والمصادقة)، وResend (إرسال رسائل البريد التحذيرية عند الطوارئ). لا يطّلع أي من هؤلاء المزوّدين على محتوى خزنتك غير المشفر ولا على كلمة السر الرئيسية.",
          ],
        },
        {
          heading: "3. مدة الاحتفاظ بالبيانات والحذف النهائي",
          paragraphs: [
            "تُحفظ البيانات المشفّرة والمعطيات الوصفية طوال فترة نشاط حسابك فقط. يمكنك حذف أي عنصر أو جهة اتصال في أي وقت من داخل الخزنة، وعند حذف الحساب نهائياً تُحذف تلقائياً جميع حزم المفاتيح والعناصر المشفّرة وجهات الاتصال وطلبات الطوارئ عبر الحذف المتسلسل في قاعدة البيانات.",
          ],
        },
        {
          heading: "4. في المغرب — القانون رقم 09-08 (اللجنة الوطنية CNDP)",
          paragraphs: [
            "إذا أُدير المشروع من المغرب أو استهدف مستخدمين فيه، فإن معالجة البريد الإلكتروني وبيانات جهات الاتصال الموثوقة تخضع لمقتضيات القانون رقم 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي.",
            "طبقاً للقانون 09-08، يحق لك ممارسة حقوق الولوج والتصحيح والتعرض أو الحذف بالتواصل مع مشغّل الخدمة. وعند الإطلاق الرسمي أو التجاري في المغرب، يُستكمل التصريح أو طلب الإذن اللازم لدى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (CNDP) ويُنشر رقم الوصل في صفحة البيانات القانونية.",
          ],
        },
        {
          heading: "5. المستخدمون في أوروبا — حقوق GDPR وبيانات جهات الاتصال",
          paragraphs: [
            "بالنسبة للمستخدمين في المنطقة الاقتصادية الأوروبية، تتم معالجة المعطيات الوصفية على أساس تنفيذ الخدمة المطلوبة (المادة 6.1.ب) والموافقة الصريحة عند التسجيل (المادة 6.1.أ)، مع ضمان حقوق الولوج والتصحيح والمحو وتصدير البيانات.",
            "بإضافتك البريد الإلكتروني لشخص موثوق، فإنك تقرّ بوجود أساس مشروع لتعيينه وتلتزم بإشعاره بأن بريده يُحفظ حصراً لإشعارات والتحقق من الوصول الطارئ، ويمكن لأي جهة اتصال موثوقة طلب حذف بريدها في أي وقت.",
          ],
        },
      ],
    },
    legalNoticePage: {
      title: "البيانات القانونية للمُشغّل (Mentions Légales)",
      subtitle:
        "التعريف بالمشغّل ومزوّدي الاستضافة وشفافية الكود مفتوح المصدر.",
      sections: [
        {
          heading: "1. ناشر ومشغّل الخدمة",
          paragraphs: [
            "اسم المشروع: خزنة مفاتيح الطوارئ (Emergency Key Vault — تطبيق ويب مفتوح المصدر بالمعرفة الصفرية).",
            "المشغّل / المسؤول عن النشر: [يُستكمل بالاسم القانوني الكامل أو اسم الشركة والعنوان والسجل التجاري قبل الإطلاق التجاري].",
            "البريد الإلكتروني للتواصل وحماية المعطيات: [يُستكمل ببريدك الرسمي مثل privacy@your-domain.com].",
          ],
        },
        {
          heading: "2. مزوّدو الاستضافة والبنية التحتية",
          paragraphs: [
            "استضافة تطبيق الويب: Vercel Inc. — 440 N Barranca Ave #4133, Covina, CA 91723, USA (https://vercel.com).",
            "قاعدة البيانات والمصادقة: Supabase Inc. (https://supabase.com).",
            "إرسال رسائل البريد الإلكتروني: Resend Inc. (https://resend.com).",
          ],
        },
        {
          heading: "3. شفافية الكود ورقم تصريح CNDP",
          paragraphs: [
            "كود التشفير المحلي (Web Crypto API AES-256-GCM) ومخطط أمان قاعدة البيانات متاحان للتدقيق العام على: https://github.com/ellaatigue-ops/family-emergency-vault.",
            "رقم وصل CNDP (المغرب — القانون 09-08): [يُضاف فور إتمام التصريح الرسمي قبل الإطلاق التجاري].",
          ],
        },
      ],
    },
  },
  es: {
    lastUpdated: "Última actualización: 16 de diciembre de 2026 · Versión 1.0",
    counselNotice:
      "Aviso: estos textos ofrecen una base operativa estructurada para un servicio Zero-Knowledge. Antes del lanzamiento comercial, revísalos con un asesor legal y completa los datos oficiales del operador.",
    footer: {
      terms: "Términos de uso",
      privacy: "Privacidad",
      disclaimer: "Exención de responsabilidad",
      legalNotice: "Aviso legal",
      tagline:
        "Cifrado local Zero-Knowledge (AES-256-GCM). Solo herramienta técnica — no constituye un testamento legal.",
    },
    signupConsent: {
      prefix: "He leído y acepto los ",
      termsLink: "Términos de uso y Exención de responsabilidad",
      andWord: " y la ",
      privacyLink: "Política de privacidad",
      suffix:
        ", y comprendo que perder mi contraseña maestra y mi hoja de emergencia impresa provoca la pérdida definitiva de mis datos.",
      requiredError:
        "Debes aceptar los Términos de uso y la Política de privacidad antes de crear una cuenta.",
    },
    kitLegalLine:
      "Aviso legal: esta hoja es únicamente una herramienta técnica de asistencia — NO constituye un testamento, poder notarial ni prueba de derechos sucesorios.",
    termsPage: {
      title: "Términos de uso y Exención de responsabilidad",
      subtitle:
        "Lee detenidamente estos términos antes de crear tu bóveda o designar un contacto de confianza.",
      sections: [
        {
          heading: "1. Cifrado Zero-Knowledge y pérdida permanente de acceso",
          paragraphs: [
            "Todos los elementos de tu bóveda se cifran localmente en tu navegador mediante una clave DEK aleatoria de 256 bits envuelta por separado con tu contraseña maestra y tu clave impresa sin conexión. El operador nunca recibe ni puede recuperar tu contraseña maestra ni tu clave impresa.",
            "Si pierdes tanto tu contraseña maestra como tu kit impreso, ningún tercero podrá recuperar tus datos. Eres el único responsable de memorizar tu contraseña maestra y custodiar la hoja impresa.",
          ],
        },
        {
          heading: "2. No es un testamento ni documento legal",
          paragraphs: [
            "Designar un contacto de confianza y habilitar el acceso diferido de emergencia es exclusivamente una herramienta técnica de organización. No equivale a un testamento, poder legal ni acredita derechos de herencia en ninguna jurisdicción.",
          ],
        },
        {
          heading: "3. Elección de contactos de confianza y disputas",
          paragraphs: [
            "Eres el único responsable de elegir a tus contactos de confianza, fijar el periodo de espera (1 a 30 días), mantener actualizada tu lista y responder a las alertas de correo. El operador no asume responsabilidad por el uso indebido por parte de un contacto ni por disputas personales o familiares.",
          ],
        },
        {
          heading: "4. Servicio 'Tal cual' (As-Is) y limitación de responsabilidad",
          paragraphs: [
            "El servicio se ofrece 'tal cual' sin garantía absoluta frente a fallos técnicos o interrupciones de alojamiento. Mantén siempre una copia de seguridad independiente. La responsabilidad total del operador queda limitada al importe abonado en los últimos 12 meses (o 0 € en cuentas gratuitas).",
          ],
        },
        {
          heading: "5. Cumplimiento con terceros",
          paragraphs: [
            "Compartir códigos de recuperación o credenciales con terceros puede infringir las condiciones de ciertos bancos o plataformas. Es tu responsabilidad verificar dichos términos antes de almacenar o habilitar el acceso a esas cuentas.",
          ],
        },
      ],
    },
    privacyPage: {
      title: "Política de privacidad y protección de datos",
      subtitle:
        "Transparencia entre cifrado local Zero-Knowledge y metadatos del servidor, Ley marroquí 09-08 (CNDP) y RGPD europeo.",
      sections: [
        {
          heading: "1. Qué se cifra localmente y qué metadatos se almacenan",
          paragraphs: [
            "Cifrado localmente en tu dispositivo (ilegible para el servidor): claves de recuperación, códigos 2FA, frases semilla, mapas de cuentas, notas y las envolturas de la DEK.",
            "Metadatos técnicos en el servidor: correo electrónico de tu cuenta, nombre y correo de cada contacto de confianza, días de espera (1–30), fechas/estados de solicitudes de emergencia y huella SHA-256 irreversible de la clave impresa.",
          ],
        },
        {
          heading: "2. Subencargados técnicos y alojamiento",
          paragraphs: [
            "Los metadatos técnicos son tratados por Vercel Inc. (alojamiento web), Supabase Inc. (base de datos PostgreSQL y autenticación) y Resend Inc. (correos de alerta de emergencia). Ninguno accede a tus secretos en texto plano.",
          ],
        },
        {
          heading: "3. Conservación y eliminación definitiva",
          paragraphs: [
            "Conservamos los datos mientras tu cuenta permanezca activa. Puedes eliminar elementos o contactos en cualquier momento y solicitar la eliminación definitiva de tu cuenta con borrado en cascada.",
          ],
        },
        {
          heading: "4. Marruecos — Ley n.º 09-08 (CNDP)",
          paragraphs: [
            "Para usuarios en Marruecos o cuando el servicio opera desde Marruecos, el tratamiento de correos y contactos de confianza está sujeto a la Ley n.º 09-08 sobre protección de datos personales, garantizando los derechos de acceso, rectificación y oposición/supresión, así como la declaración ante la CNDP antes del lanzamiento comercial.",
          ],
        },
        {
          heading: "5. Unión Europea — Derechos RGPD (GDPR)",
          paragraphs: [
            "Para usuarios en el EEE, los metadatos se tratan conforme a la ejecución del servicio (art. 6.1.b) y tu consentimiento explícito (art. 6.1.a), con pleno derecho de acceso, rectificación, supresión y portabilidad. Al añadir un contacto de confianza, te comprometes a informarle del uso exclusivo de su correo para notificaciones de emergencia.",
          ],
        },
      ],
    },
    legalNoticePage: {
      title: "Aviso Legal (Mentions Légales)",
      subtitle:
        "Identificación del operador, proveedores de alojamiento y transparencia open-source.",
      sections: [
        {
          heading: "1. Operador del servicio",
          paragraphs: [
            "Proyecto: Bóveda de Claves de Emergencia (aplicación web Zero-Knowledge de código abierto).",
            "Operador / Editor: [Completar con nombre legal o razón social, dirección y registro antes del lanzamiento comercial].",
            "Contacto y privacidad: [Completar, p. ej., privacy@tu-dominio.com].",
          ],
        },
        {
          heading: "2. Alojamiento e infraestructura",
          paragraphs: [
            "Alojamiento web: Vercel Inc. (https://vercel.com).",
            "Base de datos y autenticación: Supabase Inc. (https://supabase.com).",
            "Correo transaccional: Resend Inc. (https://resend.com).",
          ],
        },
        {
          heading: "3. Código abierto y referencia CNDP",
          paragraphs: [
            "El código de cifrado local y el esquema de seguridad son auditables en: https://github.com/ellaatigue-ops/family-emergency-vault.",
            "Referencia CNDP (Ley 09-08): [Completar tras la declaración oficial antes del lanzamiento comercial].",
          ],
        },
      ],
    },
  },
};
