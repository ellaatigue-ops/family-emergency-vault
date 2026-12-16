// lib/i18n.ts
export type Locale = "en" | "fr" | "ar" | "es";

export interface LocaleMeta {
  code: Locale;
  label: string;
  short: string;
  dir: "ltr" | "rtl";
  dateLocale: string;
}

export const LOCALES: Record<Locale, LocaleMeta> = {
  en: { code: "en", label: "English", short: "EN", dir: "ltr", dateLocale: "en-US" },
  fr: { code: "fr", label: "Français", short: "FR", dir: "ltr", dateLocale: "fr-FR" },
  ar: { code: "ar", label: "العربية", short: "AR", dir: "rtl", dateLocale: "ar-MA" },
  es: { code: "es", label: "Español", short: "ES", dir: "ltr", dateLocale: "es-ES" },
};

export interface Dictionary {
  appName: string;
  nav: {
    emergencyKit: string;
    familyPortal: string;
    vault: string;
    signIn: string;
  };
  home: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    ctaKit: string;
    ctaVault: string;
    feat1Title: string;
    feat1Desc: string;
    feat2Title: string;
    feat2Desc: string;
    feat3Title: string;
    feat3Desc: string;
    securityBanner: string;
    footerNote: string;
  };
  login: {
    loginTitle: string;
    signupTitle: string;
    loginSubtitle: string;
    signupSubtitle: string;
    loginTab: string;
    signupTab: string;
    emailLabel: string;
    passwordLabel: string;
    signupPasswordNote: string;
    submitLogin: string;
    submitSignup: string;
    processing: string;
    invalidCreds: string;
    confirmEmailMsg: string;
    missingConfig: string;
  };
  vault: {
    setupTitle: string;
    setupDesc: string;
    setupConfirmLabel: string;
    setupButton: string;
    setupMismatch: string;
    setupSuccessBanner: string;
    unlockTitle: string;
    unlockDesc: string;
    masterPasswordLabel: string;
    unlockButton: string;
    unlocking: string;
    autoLockNotice: string;
    headerTitle: string;
    headerStatus: string;
    printKit: string;
    rotateKey: string;
    lockVault: string;
    addItemTitle: string;
    serviceLabel: string;
    servicePlaceholder: string;
    categoryLabel: string;
    categories: {
      recovery_key: string;
      backup_codes: string;
      seed_phrase: string;
      account_map: string;
    };
    secretLabel: string;
    backupCodesHint: string;
    notesLabel: string;
    notesPlaceholder: string;
    encryptAndSave: string;
    saving: string;
    savedItemsTitle: string;
    emptyVault: string;
    reveal: string;
    hide: string;
    copy: string;
    copied: string;
    delete: string;
    deleteConfirm: string;
    remainingCodes: string;
    signOut: string;
    needLogin: string;
    rotatedBanner: string;
    openKitAfterSetup: string;
    dismiss: string;
  };
  contacts: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    waitLabel: string;
    addButton: string;
    adding: string;
    loading: string;
    empty: string;
    daysSuffix: string;
    remove: string;
    removeConfirm: string;
    selfEmailError: string;
    duplicateError: string;
    dayOptions: Record<number, string>;
  };
  kit: {
    previewTitle: string;
    previewSubtitle: string;
    rotateButton: string;
    printButton: string;
    ownerNameLabel: string;
    ownerEmailLabel: string;
    trustedContactLabel: string;
    waitDaysLabel: string;
    confidentialBadge: string;
    sheetTitle: string;
    sheetSubtitle: string;
    issuedLabel: string;
    ownerField: string;
    emailField: string;
    contactField: string;
    portalUrlField: string;
    qrCaption: string;
    emergencyKeyHeading: string;
    hintHeading: string;
    stepsHeading: string;
    steps: [string, string, string];
    footerWarning: string;
    footerBadge: string;
    offlineNotice: string;
  };
  emergency: {
    title: string;
    signedInAs: string;
    loginRequiredTitle: string;
    loginRequiredDesc: string;
    noDesignations: string;
    vaultLabel: string;
    waitPeriodLabel: string;
    statusPending: string;
    statusApproved: string;
    statusRejected: string;
    statusRevoked: string;
    requestButton: string;
    submitting: string;
    confirmRequest: string;
    requestSentMsg: string;
    pendingNotice: string;
    enterKeyLabel: string;
    enterKeyPlaceholder: string;
    decryptButton: string;
    decrypting: string;
    decryptedHeading: string;
    invalidKeyError: string;
  };
  reject: {
    title: string;
    subtitle: string;
    confirmButton: string;
    confirming: string;
    successTitle: string;
    successDesc: string;
    invalidTitle: string;
    invalidDesc: string;
    alreadyHandledTitle: string;
    alreadyHandledDesc: string;
    backHome: string;
  };
  importer: {
    title: string;
    subtitle: string;
    localBadge: string;
    dropzoneText: string;
    dropzoneHint: string;
    chooseFile: string;
    detectedFormat: string;
    selectAll: string;
    deselectAll: string;
    previewCount: string;
    importButton: string;
    importing: string;
    cancel: string;
    noItemsFound: string;
    importedSuccess: string;
    codesCount: string;
    formatLabels: {
      chrome_csv: string;
      apple_csv: string;
      bitwarden_csv: string;
      generic_csv: string;
      backup_codes_txt: string;
      recovery_key_txt: string;
      json_export: string;
    };
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    appName: "Emergency Key Vault",
    nav: {
      emergencyKit: "Free Emergency Kit",
      familyPortal: "Trusted Access",
      vault: "My Vault",
      signIn: "Sign In",
    },
    home: {
      eyebrow: "Zero-Knowledge Browser Encryption (AES-256-GCM)",
      headline: "Protect your recovery keys — and never get permanently locked out.",
      subheadline:
        "Organize Apple ID recovery keys, 2FA backup codes, and critical account maps encrypted locally with a dual-wrapped Vault Key, paired with a printable A4 Emergency Kit and optional time-delayed trusted access.",
      ctaKit: "Print Free Emergency Kit (No Sign-Up)",
      ctaVault: "Open Encrypted Vault",
      feat1Title: "Dual-Wrapped DEK (AES-256)",
      feat1Desc:
        "Items are encrypted locally with a random 256-bit DEK wrapped separately by your Master Password and your offline paper Emergency Key. Neither the server nor the paper alone can unlock your vault.",
      feat2Title: "Printable A4 Emergency Kit",
      feat2Desc:
        "Generate a clean single-page PDF with a high-contrast QR code and plain-language recovery instructions for yourself or a trusted contact, rendered 100% in your browser.",
      feat3Title: "Server-Enforced Wait Period",
      feat3Desc:
        "Designate a trusted contact (partner, relative, or colleague) who can request access in an emergency. A database trigger enforces your 1–30 day wait period and emails an instant POST rejection link.",
      securityBanner:
        "Hardened v2 Architecture: Envelope encryption with AAD binding, server-enforced delay triggers, and POST-only rejection immune to email link scanners.",
      footerNote: "All encryption and Emergency Kit PDF generation happen strictly inside your browser via Web Crypto API.",
    },
    login: {
      loginTitle: "Sign in to your Vault",
      signupTitle: "Create your Emergency Vault",
      loginSubtitle: "Authenticate to access your encrypted recovery keys or trusted access portal.",
      signupSubtitle: "Create an account to protect your recovery keys and optionally designate trusted contacts.",
      loginTab: "Sign In",
      signupTab: "Create Account",
      emailLabel: "Email address",
      passwordLabel: "Account password",
      signupPasswordNote:
        "This password signs you into your account only. Inside the vault you will set a separate Master Password that never leaves your browser.",
      submitLogin: "Continue to Vault",
      submitSignup: "Create Account",
      processing: "Processing...",
      invalidCreds: "Invalid email or password.",
      confirmEmailMsg: "Account created! Please check your email for the confirmation link, then sign in.",
      missingConfig: "Supabase environment variables are not configured yet. See .env.example to connect your project.",
    },
    vault: {
      setupTitle: "Initialize Your Zero-Knowledge Vault",
      setupDesc:
        "Choose a strong Master Password. Your browser will generate a random 256-bit Vault DEK and wrap it with both your Master Password and a printable 120-bit Emergency Key.",
      setupConfirmLabel: "Confirm Master Password",
      setupButton: "Generate Vault DEK & Initialize",
      setupMismatch: "Master passwords do not match or are shorter than 10 characters.",
      setupSuccessBanner:
        "Vault initialized! Print or save your Emergency Kit now — this Emergency Key is shown only once and is never stored on the server.",
      unlockTitle: "Unlock Emergency Vault",
      unlockDesc:
        "Enter your Master Password to unwrap your Vault DEK locally inside browser memory. Your password is never transmitted.",
      masterPasswordLabel: "Master Password",
      unlockButton: "Unlock Vault",
      unlocking: "Deriving key (PBKDF2 600k)...",
      autoLockNotice: "Vault automatically locked after 5 minutes of inactivity to protect your keys.",
      headerTitle: "Recovery Keys Vault",
      headerStatus: "Unlocked locally · AES-256-GCM Dual-Wrapped DEK",
      printKit: "Emergency Kit",
      rotateKey: "Rotate Paper Key",
      lockVault: "Lock Vault",
      addItemTitle: "Add Recovery Item",
      serviceLabel: "Service or Account Name",
      servicePlaceholder: "e.g., Apple ID, Google 2FA, Primary Bank",
      categoryLabel: "Template Category",
      categories: {
        recovery_key: "Recovery Key",
        backup_codes: "2FA Backup Codes",
        seed_phrase: "Wallet Seed Phrase",
        account_map: "Family Account Map",
      },
      secretLabel: "Recovery Key / Backup Codes",
      backupCodesHint: "For 2FA Backup Codes, enter one code per line or comma-separated to track used codes.",
      notesLabel: "Family Notes (optional)",
      notesPlaceholder: "e.g., Linked to primary iPhone & iCloud Photos",
      encryptAndSave: "Encrypt Locally & Save",
      saving: "Encrypting...",
      savedItemsTitle: "Encrypted Items",
      emptyVault: "Your vault is unlocked and empty. Add your first recovery key above.",
      reveal: "Reveal",
      hide: "Hide",
      copy: "Copy",
      copied: "Copied (auto-clears in 30s)",
      delete: "Delete",
      deleteConfirm: "Permanently delete this encrypted item?",
      remainingCodes: "remaining",
      signOut: "Sign Out",
      needLogin: "Please sign in first to access your vault.",
      rotatedBanner: "Emergency Key rotated without re-encrypting items! Print your updated Emergency Kit now.",
      openKitAfterSetup: "Print Emergency Kit Now",
      dismiss: "I saved it",
    },
    contacts: {
      title: "Trusted Family Contacts",
      subtitle:
        "Trusted contacts can request emergency access. You receive an instant alert and can reject within the server-enforced waiting period.",
      nameLabel: "Name / Relationship",
      namePlaceholder: "e.g., Sarah (Spouse)",
      emailLabel: "Contact Email",
      waitLabel: "Safety Wait Period",
      addButton: "Add Trusted Contact",
      adding: "Adding...",
      loading: "Loading trusted contacts...",
      empty: "No trusted contacts added yet.",
      daysSuffix: "days wait",
      remove: "Remove",
      removeConfirm: "Remove this trusted contact? They will no longer be able to request emergency access.",
      selfEmailError: "You cannot add your own email as a trusted contact.",
      duplicateError: "This email is already in your trusted contacts list.",
      dayOptions: {
        1: "1 day (24 hours)",
        3: "3 days",
        7: "7 days (Recommended)",
        14: "14 days",
        30: "30 days",
      },
    },
    kit: {
      previewTitle: "Printable Emergency Kit (A4)",
      previewSubtitle: "Generated 100% locally in your browser. Zero server upload.",
      rotateButton: "Generate New Key",
      printButton: "Print / Save as PDF",
      ownerNameLabel: "Vault Owner Name",
      ownerEmailLabel: "Account Email",
      trustedContactLabel: "Trusted Contact",
      waitDaysLabel: "Wait Period (days)",
      confidentialBadge: "CONFIDENTIAL — KEEP IN A SAFE PLACE AT HOME",
      sheetTitle: "Family Digital Emergency Kit",
      sheetSubtitle: "Offline decryption guide for essential recovery keys and family accounts",
      issuedLabel: "Issued:",
      ownerField: "Vault Owner",
      emailField: "Account Email",
      contactField: "Designated Trusted Contact",
      portalUrlField: "Emergency Portal URL",
      qrCaption: "Scan when vault is approved",
      emergencyKeyHeading: "Emergency Key (120-bit Offline Decryption Secret)",
      hintHeading: "Master Password Hint (write by hand after printing):",
      stepsHeading: "How Your Family Accesses This Vault in an Emergency",
      steps: [
        "Open the Emergency Portal URL above from any device and sign in with the trusted contact email.",
        "Click 'Request Emergency Access'. The vault owner is alerted immediately and can reject during the wait period.",
        "Once automatically approved, scan this QR code or type the Emergency Key above to unwrap the Vault Key locally.",
      ],
      footerWarning: "Do not photograph this sheet or save it in cloud storage.",
      footerBadge: "Zero-Knowledge AES-256-GCM",
      offlineNotice: "Standalone Mode: works offline with no account required. Print and store in a locked drawer or safe.",
    },
    emergency: {
      title: "Family Emergency Access Portal",
      signedInAs: "Signed in as",
      loginRequiredTitle: "Family Emergency Access",
      loginRequiredDesc: "Sign in with the email address designated by the vault owner to check or request emergency access.",
      noDesignations: "No vaults currently list your email address as a trusted contact.",
      vaultLabel: "Designated Vault",
      waitPeriodLabel: "Server-enforced safety wait period",
      statusPending: "Pending Wait Period",
      statusApproved: "Approved — Ready to Decrypt",
      statusRejected: "Rejected by Owner",
      statusRevoked: "Revoked",
      requestButton: "Request Emergency Access",
      submitting: "Submitting request...",
      confirmRequest:
        "An urgent alert will be emailed immediately to the vault owner. Access is granted automatically only if they do not reject within the waiting period. Continue?",
      requestSentMsg: "Emergency request recorded and urgent security alert sent to the vault owner.",
      pendingNotice: "Vault owner has been notified. If not rejected, automatic approval occurs on:",
      enterKeyLabel: "Enter Emergency Key (from the printed A4 Emergency Kit) or paste QR JSON:",
      enterKeyPlaceholder: "XXXX-XXXX-XXXX-XXXX-XXXX-XXXX",
      decryptButton: "Unwrap DEK & Decrypt Locally",
      decrypting: "Unwrapping DEK locally...",
      decryptedHeading: "Decrypted Recovery Items",
      invalidKeyError: "Decryption failed. Verify the Emergency Key printed on the owner's Emergency Kit.",
    },
    reject: {
      title: "Confirm Rejection of Emergency Access",
      subtitle:
        "To protect against automated email link scanners, clicking the email link does not reject automatically. Press the button below to confirm you are safe and block this request.",
      confirmButton: "Confirm Rejection (I Am Safe)",
      confirming: "Rejecting request...",
      successTitle: "Emergency Request Rejected",
      successDesc: "Your vault remains completely sealed. We recommend reviewing your Trusted Contacts list.",
      invalidTitle: "Invalid or Expired Rejection Link",
      invalidDesc: "This security link is invalid or has expired. Please sign in to your vault to manage pending requests.",
      alreadyHandledTitle: "Request Already Resolved",
      alreadyHandledDesc: "This emergency request was already rejected, approved, or revoked.",
      backHome: "Return to Home",
    },
    importer: {
      title: "Local File Import (No Manual Typing)",
      subtitle:
        "Import Chrome, Apple Passwords, or Bitwarden CSV exports, or drop 2FA backup code TXT files (Google/GitHub). Everything is parsed and encrypted strictly inside your browser.",
      localBadge: "100% Browser-Local",
      dropzoneText: "Drop a .csv, .txt, or .json file here",
      dropzoneHint: "Chrome CSV · Apple Passwords CSV · Bitwarden CSV · Google/GitHub Backup-codes.txt",
      chooseFile: "Choose File Locally",
      detectedFormat: "Detected",
      selectAll: "Select all",
      deselectAll: "Deselect all",
      previewCount: "selected for encryption",
      importButton: "Encrypt Locally & Import",
      importing: "Encrypting & importing...",
      cancel: "Cancel",
      noItemsFound: "No importable credentials or recovery codes were detected in this file.",
      importedSuccess: "Encrypted locally and saved to your vault",
      codesCount: "backup codes detected",
      formatLabels: {
        chrome_csv: "Chrome / Edge CSV",
        apple_csv: "Apple Passwords CSV",
        bitwarden_csv: "Bitwarden CSV",
        generic_csv: "Generic CSV",
        backup_codes_txt: "2FA Backup Codes (TXT)",
        recovery_key_txt: "Recovery Key (TXT)",
        json_export: "JSON Export",
      },
    },
  },
  fr: {
    appName: "Coffre Clés d'Urgence",
    nav: {
      emergencyKit: "Kit d'Urgence Gratuit",
      familyPortal: "Accès de Confiance",
      vault: "Mon Coffre",
      signIn: "Connexion",
    },
    home: {
      eyebrow: "Chiffrement Local Zero-Knowledge (AES-256-GCM)",
      headline: "Protégez vos clés de récupération sans jamais risquer de tout perdre.",
      subheadline:
        "Centralisez vos clés Apple ID, codes de secours 2FA et cartes de comptes chiffrés localement avec une clé DEK à double enveloppe, un kit papier A4 imprimable et un accès différé pour une personne de confiance.",
      ctaKit: "Imprimer le Kit Gratuit (Sans compte)",
      ctaVault: "Ouvrir le Coffre Chiffré",
      feat1Title: "DEK à Double Enveloppe (AES-256)",
      feat1Desc:
        "Vos éléments sont chiffrés localement avec une clé DEK 256 bits protégée séparément par votre mot de passe maître et votre clé papier hors ligne.",
      feat2Title: "Kit d'Urgence Imprimable A4",
      feat2Desc:
        "Générez une fiche PDF d'une page avec QR code et instructions claires pour vous ou un proche de confiance, 100 % dans votre navigateur.",
      feat3Title: "Délai Imposé par le Serveur",
      feat3Desc:
        "Un trigger PostgreSQL impose le délai de 1 à 30 jours et vous envoie une alerte avec confirmation de refus en deux étapes.",
      securityBanner:
        "Architecture v2 renforcée : chiffrement par enveloppe avec AAD, triggers de délai serveur et refus POST protégé contre les scanners d'e-mails.",
      footerNote: "Tout le chiffrement et la génération du kit PDF s'effectuent localement via Web Crypto API.",
    },
    login: {
      loginTitle: "Connexion au Coffre",
      signupTitle: "Créer votre Coffre d'Urgence",
      loginSubtitle: "Connectez-vous pour accéder à vos clés chiffrées ou au portail d'accès de confiance.",
      signupSubtitle: "Créez un compte pour sécuriser vos clés de récupération et désigner des contacts de confiance.",
      loginTab: "Connexion",
      signupTab: "Inscription",
      emailLabel: "Adresse e-mail",
      passwordLabel: "Mot de passe du compte",
      signupPasswordNote:
        "Ce mot de passe sert uniquement à la connexion. Vous définirez ensuite un mot de passe maître distinct qui ne quitte jamais le navigateur.",
      submitLogin: "Accéder au Coffre",
      submitSignup: "Créer le compte",
      processing: "Traitement...",
      invalidCreds: "E-mail ou mot de passe incorrect.",
      confirmEmailMsg: "Compte créé ! Vérifiez votre boîte e-mail pour confirmer votre adresse puis connectez-vous.",
      missingConfig: "Variables Supabase non configurées. Consultez .env.example.",
    },
    vault: {
      setupTitle: "Initialiser votre Coffre Zero-Knowledge",
      setupDesc:
        "Choisissez un mot de passe maître robuste. Votre navigateur va générer une clé DEK 256 bits et l'envelopper avec votre mot de passe maître et une clé d'urgence imprimable.",
      setupConfirmLabel: "Confirmer le mot de passe maître",
      setupButton: "Générer la DEK et Initialiser",
      setupMismatch: "Les mots de passe ne correspondent pas ou comportent moins de 10 caractères.",
      setupSuccessBanner:
        "Coffre initialisé ! Imprimez votre Kit d'Urgence maintenant — cette clé n'est affichée qu'une seule fois et n'est jamais envoyée au serveur.",
      unlockTitle: "Déverrouiller le Coffre",
      unlockDesc:
        "Saisissez votre mot de passe maître pour déchiffrer la clé DEK localement en mémoire.",
      masterPasswordLabel: "Mot de passe maître",
      unlockButton: "Déverrouiller",
      unlocking: "Dérivation PBKDF2 (600k)...",
      autoLockNotice: "Coffre verrouillé automatiquement après 5 minutes d'inactivité.",
      headerTitle: "Coffre de Clés de Récupération",
      headerStatus: "Déverrouillé localement · AES-256-GCM DEK",
      printKit: "Kit d'Urgence",
      rotateKey: "Renouveler la clé papier",
      lockVault: "Verrouiller",
      addItemTitle: "Ajouter une clé de récupération",
      serviceLabel: "Service ou Compte",
      servicePlaceholder: "ex. Apple ID, Google 2FA, Banque principale",
      categoryLabel: "Catégorie",
      categories: {
        recovery_key: "Clé de récupération",
        backup_codes: "Codes de secours 2FA",
        seed_phrase: "Phrase de récupération",
        account_map: "Carte des comptes",
      },
      secretLabel: "Clé / Codes de secours",
      backupCodesHint: "Pour les codes 2FA, saisissez un code par ligne ou séparés par des virgules.",
      notesLabel: "Notes pour la famille (optionnel)",
      notesPlaceholder: "ex. Lié à l'iPhone principal",
      encryptAndSave: "Chiffrer et Enregistrer",
      saving: "Chiffrement...",
      savedItemsTitle: "Éléments chiffrés",
      emptyVault: "Votre coffre est vide. Ajoutez votre première clé ci-dessus.",
      reveal: "Afficher",
      hide: "Masquer",
      copy: "Copier",
      copied: "Copié (effacé dans 30s)",
      delete: "Supprimer",
      deleteConfirm: "Supprimer définitivement cet élément chiffré ?",
      remainingCodes: "restants",
      signOut: "Déconnexion",
      needLogin: "Veuillez vous connecter pour accéder à votre coffre.",
      rotatedBanner: "Clé d'urgence renouvelée sans rechiffrer vos éléments ! Imprimez le nouveau kit.",
      openKitAfterSetup: "Imprimer le Kit d'Urgence",
      dismiss: "J'ai enregistré le kit",
    },
    contacts: {
      title: "Contacts Familiaux de Confiance",
      subtitle:
        "Ces contacts peuvent demander un accès d'urgence. Vous recevez une alerte immédiate pendant le délai imposé par le serveur.",
      nameLabel: "Nom / Lien",
      namePlaceholder: "ex. Sarah (Épouse)",
      emailLabel: "E-mail du contact",
      waitLabel: "Délai de sécurité",
      addButton: "Ajouter un contact",
      adding: "Ajout...",
      loading: "Chargement...",
      empty: "Aucun contact de confiance ajouté.",
      daysSuffix: "jours d'attente",
      remove: "Retirer",
      removeConfirm: "Retirer ce contact de confiance ?",
      selfEmailError: "Vous ne pouvez pas ajouter votre propre e-mail.",
      duplicateError: "Cet e-mail est déjà dans votre liste.",
      dayOptions: {
        1: "1 jour (24 heures)",
        3: "3 jours",
        7: "7 jours (Recommandé)",
        14: "14 jours",
        30: "30 jours",
      },
    },
    kit: {
      previewTitle: "Kit d'Urgence Imprimable (A4)",
      previewSubtitle: "Généré à 100 % localement dans votre navigateur.",
      rotateButton: "Nouvelle clé",
      printButton: "Imprimer / Enregistrer en PDF",
      ownerNameLabel: "Nom du propriétaire",
      ownerEmailLabel: "E-mail du compte",
      trustedContactLabel: "Contact de confiance",
      waitDaysLabel: "Délai (jours)",
      confidentialBadge: "CONFIDENTIEL — À CONSERVER EN LIEU SÛR",
      sheetTitle: "Kit d'Urgence Numérique Familial",
      sheetSubtitle: "Guide hors ligne d'accès aux clés de récupération essentielles",
      issuedLabel: "Émis le :",
      ownerField: "Propriétaire du coffre",
      emailField: "E-mail du compte",
      contactField: "Contact de confiance",
      portalUrlField: "URL du portail d'urgence",
      qrCaption: "Scanner après approbation",
      emergencyKeyHeading: "Clé d'urgence (Secret hors ligne 120 bits)",
      hintHeading: "Indice du mot de passe maître (à écrire à la main) :",
      stepsHeading: "Comment utiliser cette feuille en cas d'urgence",
      steps: [
        "Ouvrez l'URL du portail ci-dessus et connectez-vous avec l'e-mail du contact de confiance.",
        "Cliquez sur « Demander un accès d'urgence ». Le propriétaire est alerté immédiatement.",
        "Après approbation automatique, scannez ce QR code ou saisissez la clé ci-dessus pour déchiffrer localement.",
      ],
      footerWarning: "Ne photographiez pas cette feuille et ne la stockez pas dans le cloud.",
      footerBadge: "Zero-Knowledge AES-256-GCM",
      offlineNotice: "Mode autonome hors ligne : fonctionne sans compte. Imprimez et conservez en lieu sûr.",
    },
    emergency: {
      title: "Portail d'Accès d'Urgence Familial",
      signedInAs: "Connecté en tant que",
      loginRequiredTitle: "Accès d'Urgence Familial",
      loginRequiredDesc: "Connectez-vous avec l'e-mail désigné par le propriétaire du coffre.",
      noDesignations: "Aucun coffre ne vous désigne comme contact de confiance pour le moment.",
      vaultLabel: "Coffre désigné",
      waitPeriodLabel: "Délai de sécurité serveur",
      statusPending: "En attente",
      statusApproved: "Approuvé — Prêt à déchiffrer",
      statusRejected: "Refusé par le propriétaire",
      statusRevoked: "Révoqué",
      requestButton: "Demander un accès d'urgence",
      submitting: "Envoi en cours...",
      confirmRequest:
        "Une alerte immédiate sera envoyée au propriétaire. L'accès ne sera ouvert qu'à la fin du délai sans refus. Continuer ?",
      requestSentMsg: "Demande enregistrée et alerte de sécurité envoyée au propriétaire.",
      pendingNotice: "Le propriétaire a été alerté. Approbation automatique le :",
      enterKeyLabel: "Saisissez la Clé d'Urgence (de la fiche papier A4) ou le JSON du QR :",
      enterKeyPlaceholder: "XXXX-XXXX-XXXX-XXXX-XXXX-XXXX",
      decryptButton: "Déchiffrer la DEK localement",
      decrypting: "Déchiffrement local...",
      decryptedHeading: "Clés de récupération déchiffrées",
      invalidKeyError: "Échec du déchiffrement. Vérifiez la clé imprimée sur le kit d'urgence.",
    },
    reject: {
      title: "Confirmer le refus de la demande d'urgence",
      subtitle:
        "Pour éviter toute activation par un scanner de liens e-mail, le clic sur le lien ne modifie rien. Confirmez ci-dessous que vous êtes en sécurité.",
      confirmButton: "Confirmer le refus (Je vais bien)",
      confirming: "Annulation en cours...",
      successTitle: "Demande d'urgence refusée",
      successDesc: "Votre coffre reste totalement verrouillé. Pensez à vérifier vos contacts de confiance.",
      invalidTitle: "Lien invalide ou expiré",
      invalidDesc: "Ce lien de sécurité est invalide ou expiré. Connectez-vous à votre coffre pour gérer vos demandes.",
      alreadyHandledTitle: "Demande déjà traitée",
      alreadyHandledDesc: "Cette demande d'urgence a déjà été refusée, approuvée ou révoquée.",
      backHome: "Retour à l'accueil",
    },
    importer: {
      title: "Importation locale de fichiers (Sans saisie manuelle)",
      subtitle:
        "Importez vos exports CSV Chrome, Apple Passwords ou Bitwarden, ou déposez un fichier TXT de codes 2FA (Google/GitHub). Tout est analysé et chiffré localement dans votre navigateur.",
      localBadge: "100 % Local Navigateur",
      dropzoneText: "Déposez un fichier .csv, .txt ou .json ici",
      dropzoneHint: "CSV Chrome · CSV Apple Passwords · CSV Bitwarden · Backup-codes.txt Google/GitHub",
      chooseFile: "Choisir un fichier local",
      detectedFormat: "Détecté",
      selectAll: "Tout sélectionner",
      deselectAll: "Tout désélectionner",
      previewCount: "sélectionné(s) pour chiffrement",
      importButton: "Chiffrer localement et Importer",
      importing: "Chiffrement et importation...",
      cancel: "Annuler",
      noItemsFound: "Aucun identifiant ou code de récupération détecté dans ce fichier.",
      importedSuccess: "Chiffré localement et enregistré dans votre coffre",
      codesCount: "codes de secours détectés",
      formatLabels: {
        chrome_csv: "CSV Chrome / Edge",
        apple_csv: "CSV Apple Passwords",
        bitwarden_csv: "CSV Bitwarden",
        generic_csv: "CSV générique",
        backup_codes_txt: "Codes de secours 2FA (TXT)",
        recovery_key_txt: "Clé de récupération (TXT)",
        json_export: "Export JSON",
      },
    },
  },
  ar: {
    appName: "خزنة مفاتيح الطوارئ",
    nav: {
      emergencyKit: "بطاقة الطوارئ المجانية",
      familyPortal: "بوابة الموثوقين",
      vault: "خزنتي",
      signIn: "تسجيل الدخول",
    },
    home: {
      eyebrow: "تشفير محلي بالمعرفة الصفرية (AES-256-GCM)",
      headline: "احفظ مفاتيح الاسترداد بأمان، ولا تخسر الوصول إلى حساباتك أبداً.",
      subheadline:
        "نظّم مفاتيح Apple ID ورموز 2FA وخريطة الحسابات بتشفير محلي مزدوج التغليف (Dual-Wrapped DEK)، مع بطاقة طوارئ ورقية A4 وإمكانية منح وصول مؤجّل لشخص موثوق.",
      ctaKit: "اطبع بطاقة الطوارئ مجاناً (بدون تسجيل)",
      ctaVault: "فتح الخزنة المشفرة",
      feat1Title: "تشفير مزدوج التغليف (Dual-Wrapped DEK)",
      feat1Desc:
        "تُشفَّر العناصر محلياً بمفتاح عشوائي 256-bit يُغلَّف مرتين: بكلمة السر الرئيسية وبمفتاح البطاقة الورقية. لا الخادم وحده ولا الورقة وحدها تفتح الخزنة.",
      feat2Title: "بطاقة طوارئ ورقية A4",
      feat2Desc:
        "ولّد صفحة PDF نظيفة تحتوي على رمز QR وتعليمات واضحة لك أو لأي شخص موثوق، بالكامل داخل متصفحك دون إرسال أي حرف للخادم.",
      feat3Title: "فترة انتظار يفرضها الخادم",
      feat3Desc:
        "يفرض Trigger في قاعدة البيانات مهلة 1–30 يوماً مع تنبيه فوري بالبريد ورابط رفض مؤكد بـ POST ضد فاحصي الروابط.",
      securityBanner:
        "بنية v2 المحصّنة: تشفير مغلّف مع ربط AAD، فرض مهلة الانتظار من الخادم، وتأكيد الرفض عبر POST فقط.",
      footerNote: "جميع عمليات التشفير وتوليد بطاقة الطوارئ تتم محلياً داخل متصفحك عبر Web Crypto API.",
    },
    login: {
      loginTitle: "تسجيل الدخول إلى الخزنة",
      signupTitle: "إنشاء خزنة مفاتيح الطوارئ",
      loginSubtitle: "سجّل الدخول للوصول إلى مفاتيحك المشفرة أو بوابة الوصول الموثوق.",
      signupSubtitle: "أنشئ حساباً لحفظ مفاتيح الاسترداد وتعيين أشخاص موثوقين عند الحاجة.",
      loginTab: "تسجيل الدخول",
      signupTab: "حساب جديد",
      emailLabel: "البريد الإلكتروني",
      passwordLabel: "كلمة مرور الحساب",
      signupPasswordNote:
        "هذه كلمة مرور تسجيل الدخول فقط. داخل الخزنة ستنشئ كلمة سر رئيسية منفصلة لا تغادر متصفحك أبداً.",
      submitLogin: "الدخول إلى الخزنة",
      submitSignup: "إنشاء الحساب",
      processing: "جاري المعالجة...",
      invalidCreds: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      confirmEmailMsg: "تم إنشاء الحساب! يرجى تأكيد بريدك الإلكتروني عبر الرابط المرسل ثم تسجيل الدخول.",
      missingConfig: "متغيرات Supabase غير مضبوطة بعد. راجع ملف .env.example.",
    },
    vault: {
      setupTitle: "تهيئة خزنة المعرفة الصفرية",
      setupDesc:
        "اختر كلمة سر رئيسية قوية. سيولّد متصفحك مفتاح خزنة عشوائياً (DEK 256-bit) ويغلّفه بكلمة السر الرئيسية وبمفتاح بطاقة الطوارئ الورقية (120-bit).",
      setupConfirmLabel: "تأكيد كلمة السر الرئيسية",
      setupButton: "توليد مفتاح DEK وتهيئة الخزنة",
      setupMismatch: "كلمتا السر غير متطابقتين أو أقل من 10 أحرف.",
      setupSuccessBanner:
        "تمت تهيئة الخزنة! اطبع بطاقة الطوارئ الآن — مفتاح الطوارئ يظهر مرة واحدة هنا ولا يُحفظ أبداً على الخادم.",
      unlockTitle: "فتح صندوق الطوارئ",
      unlockDesc:
        "أدخل كلمة السر الرئيسية لفك تغليف مفتاح الخزنة محلياً في ذاكرة المتصفح. لا تُرسل كلمة السر إلى الخادم أبداً.",
      masterPasswordLabel: "كلمة السر الرئيسية",
      unlockButton: "فتح الخزنة",
      unlocking: "جاري اشتقاق المفتاح (PBKDF2 600k)...",
      autoLockNotice: "تم قفل الخزنة تلقائياً بعد 5 دقائق من عدم النشاط لحماية مفاتيحك.",
      headerTitle: "خزنة مفاتيح الاسترداد",
      headerStatus: "مفتوحة محلياً · AES-256-GCM DEK",
      printKit: "بطاقة الطوارئ",
      rotateKey: "تدوير المفتاح الورقي",
      lockVault: "قفل الخزنة",
      addItemTitle: "إضافة مفتاح استرداد جديد",
      serviceLabel: "اسم الخدمة أو الحساب",
      servicePlaceholder: "مثال: Apple ID، رموز Google 2FA، البنك",
      categoryLabel: "التصنيف",
      categories: {
        recovery_key: "مفتاح استرداد",
        backup_codes: "رموز تحقق ثنائي (2FA)",
        seed_phrase: "عبارة استرداد محفظة",
        account_map: "خريطة حسابات العائلة",
      },
      secretLabel: "مفتاح الاسترداد أو الرموز",
      backupCodesHint: "لرموز 2FA، أدخل رمزاً في كل سطر أو افصلها بفواصل لتتبع الرموز المستخدمة.",
      notesLabel: "ملاحظات للعائلة (اختياري)",
      notesPlaceholder: "مثال: مرتبط بهاتف الآيفون الأساسي",
      encryptAndSave: "تشفير محلي وحفظ",
      saving: "جاري التشفير...",
      savedItemsTitle: "العناصر المشفرة",
      emptyVault: "خزنتك مفتوحة وفارغة حالياً. أضف أول مفتاح استرداد أعلاه.",
      reveal: "إظهار",
      hide: "إخفاء",
      copy: "نسخ",
      copied: "تم النسخ (يُمسح تلقائياً بعد 30ث)",
      delete: "حذف",
      deleteConfirm: "هل تريد حذف هذا العنصر المشفر نهائياً؟",
      remainingCodes: "متبقٍ",
      signOut: "خروج",
      needLogin: "يرجى تسجيل الدخول أولاً للوصول إلى خزنتك.",
      rotatedBanner: "تم تدوير مفتاح الطوارئ بنجاح دون إعادة تشفير العناصر! اطبع البطاقة المحدّثة الآن.",
      openKitAfterSetup: "طباعة بطاقة الطوارئ الآن",
      dismiss: "تم الحفظ",
    },
    contacts: {
      title: "الأشخاص الموثوقون للوصول الطارئ",
      subtitle:
        "يمكن لهؤلاء الأشخاص طلب الوصول الطارئ. تصلك رسالة تحذيرية فورية ويمكنك الرفض خلال فترة الانتظار التي يفرضها الخادم.",
      nameLabel: "الاسم / صلة القرابة",
      namePlaceholder: "مثال: سارة (الزوجة)",
      emailLabel: "البريد الإلكتروني",
      waitLabel: "فترة الانتظار الأمنية",
      addButton: "إضافة شخص موثوق",
      adding: "جاري الإضافة...",
      loading: "جاري تحميل القائمة...",
      empty: "لم تضف أي شخص موثوق بعد.",
      daysSuffix: "يوم انتظار",
      remove: "إزالة",
      removeConfirm: "هل تريد إزالة هذا الشخص الموثوق؟ لن يتمكن من طلب الوصول الطارئ.",
      selfEmailError: "لا يمكنك إضافة بريدك الإلكتروني الشخصي كشخص موثوق.",
      duplicateError: "هذا البريد الإلكتروني مضاف مسبقاً.",
      dayOptions: {
        1: "يوم واحد (24 ساعة)",
        3: "3 أيام",
        7: "7 أيام (موصى به)",
        14: "14 يوماً",
        30: "30 يوماً",
      },
    },
    kit: {
      previewTitle: "بطاقة الطوارئ الورقية (A4)",
      previewSubtitle: "تُولَّد بالكامل داخل متصفحك ولا تُرسل إلى أي خادم.",
      rotateButton: "توليد مفتاح جديد",
      printButton: "طباعة / حفظ كـ PDF",
      ownerNameLabel: "اسم صاحب الخزنة",
      ownerEmailLabel: "البريد الإلكتروني للحساب",
      trustedContactLabel: "الشخص الموثوق",
      waitDaysLabel: "فترة الانتظار (أيام)",
      confidentialBadge: "وثيقة سرية — تُحفظ في مكان آمن بالمنزل",
      sheetTitle: "بطاقة الطوارئ الرقمية للعائلة",
      sheetSubtitle: "دليل الوصول غير المتصل إلى مفاتيح الاسترداد والحسابات المهمة",
      issuedLabel: "تاريخ الإصدار:",
      ownerField: "صاحب الخزنة",
      emailField: "البريد الإلكتروني للحساب",
      contactField: "الشخص الموثوق",
      portalUrlField: "رابط بوابة الوصول الطارئ",
      qrCaption: "امسح الرمز بعد الموافقة",
      emergencyKeyHeading: "مفتاح الطوارئ (سر فك التشفير الورقي 120-bit)",
      hintHeading: "تلميح كلمة السر الرئيسية (اكتبه بخط يدك بعد الطباعة):",
      stepsHeading: "كيف تستخدم العائلة هذه الورقة في حالات الطوارئ؟",
      steps: [
        "افتح رابط بوابة الطوارئ أعلاه وسجّل الدخول ببريد الشخص الموثوق.",
        "اضغط «طلب وصول طارئ». يصلك إشعار فوري ويمكنك الرفض خلال فترة الانتظار.",
        "بعد الموافقة التلقائية، امسح رمز الـ QR أو أدخل مفتاح الطوارئ أعلاه لفك تشفير الخزنة محلياً.",
      ],
      footerWarning: "لا تلتقط صورة لهذه الورقة ولا تحفظها في السحابة.",
      footerBadge: "تشفير محلي Zero-Knowledge",
      offlineNotice: "الوضع المستقل: يعمل بدون تسجيل دخول. اطبع الورقة واحفظها في درج مقفل أو خزنة منزلية.",
    },
    emergency: {
      title: "بوابة الوصول الطارئ للعائلة",
      signedInAs: "مسجل الدخول بصفتك",
      loginRequiredTitle: "بوابة الوصول الطارئ للعائلة",
      loginRequiredDesc: "سجّل الدخول بنفس البريد الإلكتروني المسجل لدى صاحب الخزنة للمتابعة.",
      noDesignations: "لا توجد أي خزنة مسجلة باسمك كشخص موثوق حالياً.",
      vaultLabel: "الخزنة المرتبطة",
      waitPeriodLabel: "فترة الانتظار المفروضة من الخادم",
      statusPending: "قيد الانتظار",
      statusApproved: "تمت الموافقة — جاهز لفك التشفير",
      statusRejected: "مرفوض من المالك",
      statusRevoked: "ملغى",
      requestButton: "تقديم طلب وصول طارئ",
      submitting: "جاري إرسال الطلب...",
      confirmRequest:
        "سيتم إرسال تنبيه أمني فوري لصاحب الخزنة. لن يُمنح الوصول إلا بعد انقضاء فترة الانتظار دون رفض. هل تريد المتابعة؟",
      requestSentMsg: "تم تسجيل طلب الوصول الطارئ وإرسال البريد التحذيري لصاحب الخزنة.",
      pendingNotice: "تم إبلاغ صاحب الخزنة. إذا لم يُرفض الطلب، تتم الموافقة تلقائياً بتاريخ:",
      enterKeyLabel: "أدخل مفتاح الطوارئ (من البطاقة الورقية A4) أو الصق محتوى QR:",
      enterKeyPlaceholder: "XXXX-XXXX-XXXX-XXXX-XXXX-XXXX",
      decryptButton: "فك تغليف DEK وعرض المفاتيح محلياً",
      decrypting: "جاري فك التشفير محلياً...",
      decryptedHeading: "مفاتيح الاسترداد المفكوكة محلياً",
      invalidKeyError: "فشل فك التشفير. تأكد من صحة مفتاح الطوارئ المطبوع على البطاقة الورقية.",
    },
    reject: {
      title: "تأكيد رفض طلب الوصول الطارئ",
      subtitle:
        "لحماية حسابك من فاحصي الروابط التلقائيين في البريد الإلكتروني، فتح الرابط لا يرفض الطلب تلقائياً. اضغط الزر أدناه لتأكيد أنك بخير وإلغاء الطلب.",
      confirmButton: "تأكيد الرفض (أنا بخير)",
      confirming: "جاري رفض الطلب...",
      successTitle: "تم رفض طلب الوصول الطارئ بنجاح",
      successDesc: "خزنتك آمنة تماماً ولم يُمنح أي وصول. ننصح بمراجعة قائمة الأشخاص الموثوقين.",
      invalidTitle: "رابط غير صالح أو منتهي الصلاحية",
      invalidDesc: "هذا الرابط الأمني غير صالح أو انتهت صلاحيته. يرجى الدخول إلى خزنتك لإدارة الطلبات.",
      alreadyHandledTitle: "تمت معالجة الطلب مسبقاً",
      alreadyHandledDesc: "تم رفض هذا الطلب أو الموافقة عليه أو إلغاؤه مسبقاً.",
      backHome: "العودة للرئيسية",
    },
    importer: {
      title: "الاستيراد المحلي للملفات (بدون كتابة يدوية)",
      subtitle:
        "استورد ملفات CSV من Chrome أو Apple Passwords أو Bitwarden، أو اسحب ملفات TXT لرموز 2FA (مثل Google و GitHub). تتم القراءة والتشفير بالكامل داخل متصفحك.",
      localBadge: "محلي 100% داخل المتصفح",
      dropzoneText: "اسحب وأفلت ملف .csv أو .txt أو .json هنا",
      dropzoneHint: "Chrome CSV · Apple Passwords CSV · Bitwarden CSV · ملفات Backup-codes.txt",
      chooseFile: "اختيار ملف من الجهاز",
      detectedFormat: "التنسيق المكتشف",
      selectAll: "تحديد الكل",
      deselectAll: "إلغاء التحديد",
      previewCount: "عنصر محدد للتشفير",
      importButton: "تشفير محلي واستيراد",
      importing: "جاري التشفير والاستيراد...",
      cancel: "إلغاء",
      noItemsFound: "لم يتم العثور على بيانات أو رموز استرداد قابلة للاستيراد في هذا الملف.",
      importedSuccess: "تم التشفير محلياً والحفظ في خزنتك بنجاح",
      codesCount: "رمز احتياطي مكتشف",
      formatLabels: {
        chrome_csv: "ملف Chrome / Edge CSV",
        apple_csv: "ملف Apple Passwords CSV",
        bitwarden_csv: "ملف Bitwarden CSV",
        generic_csv: "ملف CSV عام",
        backup_codes_txt: "رموز تحقق ثنائي 2FA (TXT)",
        recovery_key_txt: "مفتاح استرداد (TXT)",
        json_export: "نسخة احتياطية JSON",
      },
    },
  },
  es: {
    appName: "Bóveda de Claves de Emergencia",
    nav: {
      emergencyKit: "Kit de Emergencia Gratis",
      familyPortal: "Acceso de Confianza",
      vault: "Mi Bóveda",
      signIn: "Iniciar sesión",
    },
    home: {
      eyebrow: "Cifrado Local Zero-Knowledge (AES-256-GCM)",
      headline: "Protege tus claves de recuperación sin arriesgar nunca el acceso a tus cuentas.",
      subheadline:
        "Organiza claves de Apple ID, códigos 2FA y mapas de cuentas cifrados localmente con una DEK de doble envoltura, kit imprimible A4 y acceso diferido para un contacto de confianza.",
      ctaKit: "Imprimir Kit Gratis (Sin registro)",
      ctaVault: "Abrir Bóveda Cifrada",
      feat1Title: "DEK de Doble Envoltura (AES-256)",
      feat1Desc:
        "Cada elemento se cifra localmente con una DEK aleatoria de 256 bits envuelta por tu contraseña maestra y tu clave impresa sin conexión.",
      feat2Title: "Kit Imprimible A4",
      feat2Desc:
        "Genera una hoja PDF limpia con código QR e instrucciones claras para ti o tu contacto de confianza, 100 % en tu navegador.",
      feat3Title: "Espera Impuesta por el Servidor",
      feat3Desc:
        "Un trigger de PostgreSQL impone la espera de 1–30 días y envía una alerta con rechazo en dos pasos vía POST.",
      securityBanner:
        "Arquitectura v2 reforzada: cifrado por envoltura con AAD, triggers de espera en servidor y rechazo POST seguro contra escáneres de correo.",
      footerNote: "Todo el cifrado y la generación del kit PDF ocurren localmente mediante Web Crypto API.",
    },
    login: {
      loginTitle: "Iniciar sesión en tu Bóveda",
      signupTitle: "Crear tu Bóveda de Emergencia",
      loginSubtitle: "Inicia sesión para acceder a tus claves cifradas o al portal de acceso de confianza.",
      signupSubtitle: "Crea una cuenta para guardar claves de recuperación y designar contactos de confianza.",
      loginTab: "Iniciar sesión",
      signupTab: "Crear cuenta",
      emailLabel: "Correo electrónico",
      passwordLabel: "Contraseña de la cuenta",
      signupPasswordNote:
        "Esta contraseña solo inicia sesión en tu cuenta. Dentro de la bóveda definirás una contraseña maestra separada que nunca sale del navegador.",
      submitLogin: "Ir a la Bóveda",
      submitSignup: "Crear cuenta",
      processing: "Procesando...",
      invalidCreds: "Correo o contraseña incorrectos.",
      confirmEmailMsg: "¡Cuenta creada! Revisa tu correo para confirmar tu cuenta y luego inicia sesión.",
      missingConfig: "Variables de Supabase sin configurar. Consulta .env.example.",
    },
    vault: {
      setupTitle: "Inicializar tu Bóveda Zero-Knowledge",
      setupDesc:
        "Elige una contraseña maestra fuerte. Tu navegador generará una DEK aleatoria de 256 bits y la envolverá con tu contraseña maestra y una clave de emergencia imprimible.",
      setupConfirmLabel: "Confirmar contraseña maestra",
      setupButton: "Generar DEK e Inicializar",
      setupMismatch: "Las contraseñas no coinciden o tienen menos de 10 caracteres.",
      setupSuccessBanner:
        "¡Bóveda inicializada! Imprime tu Kit de Emergencia ahora — esta clave se muestra una sola vez y nunca se guarda en el servidor.",
      unlockTitle: "Desbloquear Bóveda",
      unlockDesc:
        "Introduce tu contraseña maestra para desenvolver la DEK localmente en memoria.",
      masterPasswordLabel: "Contraseña maestra",
      unlockButton: "Desbloquear",
      unlocking: "Derivando clave (PBKDF2 600k)...",
      autoLockNotice: "Bóveda bloqueada automáticamente tras 5 minutos de inactividad.",
      headerTitle: "Bóveda de Claves de Recuperación",
      headerStatus: "Desbloqueada localmente · AES-256-GCM DEK",
      printKit: "Kit de Emergencia",
      rotateKey: "Rotar clave impresa",
      lockVault: "Bloquear",
      addItemTitle: "Añadir clave de recuperación",
      serviceLabel: "Servicio o Cuenta",
      servicePlaceholder: "ej. Apple ID, Google 2FA, Banco principal",
      categoryLabel: "Categoría",
      categories: {
        recovery_key: "Clave de recuperación",
        backup_codes: "Códigos de respaldo 2FA",
        seed_phrase: "Frase semilla de billetera",
        account_map: "Mapa de cuentas familiares",
      },
      secretLabel: "Clave / Códigos de respaldo",
      backupCodesHint: "Para códigos 2FA, escribe uno por línea o separados por comas para marcar los usados.",
      notesLabel: "Notas familiares (opcional)",
      notesPlaceholder: "ej. Vinculado al iPhone principal",
      encryptAndSave: "Cifrar y Guardar",
      saving: "Cifrando...",
      savedItemsTitle: "Elementos cifrados",
      emptyVault: "Tu bóveda está vacía. Añade tu primera clave arriba.",
      reveal: "Mostrar",
      hide: "Ocultar",
      copy: "Copiar",
      copied: "Copiado (se borra en 30s)",
      delete: "Eliminar",
      deleteConfirm: "¿Eliminar permanentemente este elemento cifrado?",
      remainingCodes: "restantes",
      signOut: "Cerrar sesión",
      needLogin: "Inicia sesión para acceder a tu bóveda.",
      rotatedBanner: "¡Clave de emergencia rotada sin recifrar elementos! Imprime tu kit actualizado.",
      openKitAfterSetup: "Imprimir Kit ahora",
      dismiss: "Ya lo guardé",
    },
    contacts: {
      title: "Contactos Familiares de Confianza",
      subtitle:
        "Estos contactos pueden solicitar acceso de emergencia. Recibirás alerta inmediata durante el periodo de espera impuesto por el servidor.",
      nameLabel: "Nombre / Relación",
      namePlaceholder: "ej. Sarah (Esposa)",
      emailLabel: "Correo del contacto",
      waitLabel: "Periodo de espera",
      addButton: "Añadir contacto",
      adding: "Añadiendo...",
      loading: "Cargando...",
      empty: "Aún no has añadido contactos de confianza.",
      daysSuffix: "días de espera",
      remove: "Eliminar",
      removeConfirm: "¿Eliminar este contacto de confianza?",
      selfEmailError: "No puedes añadir tu propio correo.",
      duplicateError: "Este correo ya está en tu lista.",
      dayOptions: {
        1: "1 día (24 horas)",
        3: "3 días",
        7: "7 días (Recomendado)",
        14: "14 días",
        30: "30 días",
      },
    },
    kit: {
      previewTitle: "Kit de Emergencia Imprimible (A4)",
      previewSubtitle: "Generado 100 % localmente en tu navegador.",
      rotateButton: "Generar nueva clave",
      printButton: "Imprimir / Guardar PDF",
      ownerNameLabel: "Nombre del propietario",
      ownerEmailLabel: "Correo de la cuenta",
      trustedContactLabel: "Contacto de confianza",
      waitDaysLabel: "Espera (días)",
      confidentialBadge: "CONFIDENCIAL — GUARDAR EN UN LUGAR SEGURO EN CASA",
      sheetTitle: "Kit Digital Familiar de Emergencia",
      sheetSubtitle: "Guía sin conexión para recuperar claves esenciales y cuentas familiares",
      issuedLabel: "Emitido:",
      ownerField: "Propietario",
      emailField: "Correo de la cuenta",
      contactField: "Contacto de confianza",
      portalUrlField: "URL del portal de emergencia",
      qrCaption: "Escanear tras aprobación",
      emergencyKeyHeading: "Clave de emergencia (Secreto sin conexión 120 bits)",
      hintHeading: "Pista de contraseña maestra (escribir a mano tras imprimir):",
      stepsHeading: "Cómo usa tu familia esta hoja en una emergencia",
      steps: [
        "Abre la URL del portal de emergencia e inicia sesión con el correo del contacto de confianza.",
        "Pulsa 'Solicitar acceso de emergencia'. El propietario recibe una alerta inmediata.",
        "Una vez aprobada automáticamente, escanea este código QR o escribe la clave para descifrar localmente.",
      ],
      footerWarning: "No fotografíes esta hoja ni la subas a la nube.",
      footerBadge: "Zero-Knowledge AES-256-GCM",
      offlineNotice: "Modo independiente sin conexión: funciona sin cuenta. Imprime y guarda en un lugar seguro.",
    },
    emergency: {
      title: "Portal Familiar de Acceso de Emergencia",
      signedInAs: "Sesión iniciada como",
      loginRequiredTitle: "Acceso de Emergencia Familiar",
      loginRequiredDesc: "Inicia sesión con el correo designado por el propietario de la bóveda.",
      noDesignations: "Ninguna bóveda te incluye actualmente como contacto de confianza.",
      vaultLabel: "Bóveda designada",
      waitPeriodLabel: "Periodo de espera impuesto por servidor",
      statusPending: "En espera",
      statusApproved: "Aprobada — Lista para descifrar",
      statusRejected: "Rechazada por el propietario",
      statusRevoked: "Revocada",
      requestButton: "Solicitar acceso de emergencia",
      submitting: "Enviando solicitud...",
      confirmRequest:
        "Se enviará una alerta inmediata al propietario. El acceso se concede solo si no se rechaza durante la espera. ¿Continuar?",
      requestSentMsg: "Solicitud registrada y alerta de seguridad enviada al propietario.",
      pendingNotice: "Se ha notificado al propietario. Aprobación automática el:",
      enterKeyLabel: "Introduce la Clave de Emergencia (de la hoja A4) o el JSON del QR:",
      enterKeyPlaceholder: "XXXX-XXXX-XXXX-XXXX-XXXX-XXXX",
      decryptButton: "Desenvolver DEK y Descifrar",
      decrypting: "Descifrando localmente...",
      decryptedHeading: "Claves de recuperación descifradas",
      invalidKeyError: "Error al descifrar. Comprueba la clave impresa en el kit de emergencia.",
    },
    reject: {
      title: "Confirmar rechazo de solicitud de emergencia",
      subtitle:
        "Para protegerte frente a escáneres automáticos de enlaces de correo, abrir este enlace no rechaza nada automáticamente. Confirma abajo que estás bien.",
      confirmButton: "Confirmar rechazo (Estoy bien)",
      confirming: "Rechazando...",
      successTitle: "Solicitud de emergencia rechazada",
      successDesc: "Tu bóveda sigue completamente sellada. Recomendamos revisar tus contactos de confianza.",
      invalidTitle: "Enlace inválido o caducado",
      invalidDesc: "Este enlace de seguridad es inválido o caducó. Inicia sesión en tu bóveda para gestionar solicitudes.",
      alreadyHandledTitle: "Solicitud ya resuelta",
      alreadyHandledDesc: "Esta solicitud de emergencia ya fue rechazada, aprobada o revocada.",
      backHome: "Volver al inicio",
    },
    importer: {
      title: "Importación local de archivos (Sin escritura manual)",
      subtitle:
        "Importa exportaciones CSV de Chrome, Apple Passwords o Bitwarden, o arrastra archivos TXT de códigos 2FA (Google/GitHub). Todo se procesa y cifra localmente en tu navegador.",
      localBadge: "100 % Local Navegador",
      dropzoneText: "Arrastra un archivo .csv, .txt o .json aquí",
      dropzoneHint: "CSV Chrome · CSV Apple Passwords · CSV Bitwarden · Backup-codes.txt Google/GitHub",
      chooseFile: "Elegir archivo local",
      detectedFormat: "Detectado",
      selectAll: "Seleccionar todo",
      deselectAll: "Deseleccionar todo",
      previewCount: "seleccionado(s) para cifrar",
      importButton: "Cifrar localmente e Importar",
      importing: "Cifrando e importando...",
      cancel: "Cancelar",
      noItemsFound: "No se detectaron credenciales ni códigos de recuperación en este archivo.",
      importedSuccess: "Cifrado localmente y guardado en tu bóveda",
      codesCount: "códigos de respaldo detectados",
      formatLabels: {
        chrome_csv: "CSV Chrome / Edge",
        apple_csv: "CSV Apple Passwords",
        bitwarden_csv: "CSV Bitwarden",
        generic_csv: "CSV genérico",
        backup_codes_txt: "Códigos 2FA (TXT)",
        recovery_key_txt: "Clave de recuperación (TXT)",
        json_export: "Exportación JSON",
      },
    },
  },
};
