// lib/i18n-extra.ts
import type { Locale } from "./i18n";

export interface ExtraDictionary {
  auth: {
    forgotPassword: string;
    forgotTitle: string;
    forgotSubtitle: string;
    sendResetLink: string;
    resetSentMsg: string;
    backToLogin: string;
    resetPageTitle: string;
    resetPageSubtitle: string;
    newPasswordLabel: string;
    confirmNewPasswordLabel: string;
    updatePasswordBtn: string;
    passwordUpdatedMsg: string;
    passwordMismatch: string;
    showPassword: string;
    hidePassword: string;
    verifyEmailTitle: string;
    verifyEmailDesc: string;
    verifyEmailHint: string;
    resendEmailBtn: string;
    resendingEmail: string;
    resendSuccess: string;
    alreadyConfirmedBtn: string;
    alreadyRegisteredMsg: string;
  };
  recovery: {
    unlockTab: string;
    recoverTab: string;
    recoverDesc: string;
    emergencyKeyLabel: string;
    newMasterPassLabel: string;
    confirmNewMasterPassLabel: string;
    recoverButton: string;
    recovering: string;
    recoverSuccess: string;
    searchPlaceholder: string;
    allCategories: string;
    strengthWeak: string;
    strengthFair: string;
    strengthStrong: string;
    menuLabel: string;
    vaultUnlockedBadge: string;
    lockQuickBtn: string;
  };
  kitExtra: {
    ownerPlaceholder: string;
    contactPlaceholder: string;
    standaloneSignedInWarn: string;
    goToVaultBtn: string;
    vaultLinkedBadge: string;
  };
  landing: {
    howItWorksTitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    previewVaultLabel: string;
    previewPaperLabel: string;
    previewWaitLabel: string;
  };
}

export const EXTRA_I18N: Record<Locale, ExtraDictionary> = {
  en: {
    auth: {
      forgotPassword: "Forgot account password?",
      forgotTitle: "Reset Account Password",
      forgotSubtitle:
        "Enter your account email and we will send a secure password reset link. (Note: resetting your account password never exposes or changes your local Vault Master Password.)",
      sendResetLink: "Send Reset Link",
      resetSentMsg:
        "Reset link sent! Check your email inbox (and spam folder) to set a new account password.",
      backToLogin: "Back to Sign In",
      resetPageTitle: "Set a New Account Password",
      resetPageSubtitle: "Choose a strong password for signing into your account.",
      newPasswordLabel: "New account password",
      confirmNewPasswordLabel: "Confirm new password",
      updatePasswordBtn: "Update Password",
      passwordUpdatedMsg: "Password updated! Redirecting you to Sign In...",
      passwordMismatch: "Passwords do not match or are shorter than 8 characters.",
      showPassword: "Show",
      hidePassword: "Hide",
      verifyEmailTitle: "Confirm Your Email Address",
      verifyEmailDesc:
        "We sent a confirmation link to the email below. Open it to activate your account before signing in.",
      verifyEmailHint: "Didn't receive it? Check your spam/junk folder or resend below.",
      resendEmailBtn: "Resend Confirmation Email",
      resendingEmail: "Resending...",
      resendSuccess: "Confirmation email resent! Please check your inbox.",
      alreadyConfirmedBtn: "I Confirmed My Email — Sign In",
      alreadyRegisteredMsg:
        "An account with this email already exists. Please sign in or reset your password.",
    },
    recovery: {
      unlockTab: "Master Password",
      recoverTab: "Forgot? Use Paper Key",
      recoverDesc:
        "Forgot your Master Password? Enter the 120-bit Emergency Key from your printed A4 Emergency Kit to unwrap your Vault DEK locally and set a brand-new Master Password — without losing a single item.",
      emergencyKeyLabel: "Printed Emergency Key (or QR JSON)",
      newMasterPassLabel: "New Master Password (min 10 chars)",
      confirmNewMasterPassLabel: "Confirm New Master Password",
      recoverButton: "Recover Vault & Set New Master Password",
      recovering: "Unwrapping DEK & re-wrapping...",
      recoverSuccess: "Vault recovered and Master Password updated successfully!",
      searchPlaceholder: "Search services or notes...",
      allCategories: "All",
      strengthWeak: "Weak",
      strengthFair: "Fair",
      strengthStrong: "Strong",
      menuLabel: "Menu",
      vaultUnlockedBadge: "Unlocked",
      lockQuickBtn: "Lock",
    },
    kitExtra: {
      ownerPlaceholder: "Alex Morgan",
      contactPlaceholder: "Sam (Partner / Trusted Contact)",
      standaloneSignedInWarn:
        "Heads up: You are signed in, and this standalone page generates an unlinked offline key. To print the Emergency Kit tied to your encrypted vault, use 'Rotate Paper Key' inside My Vault.",
      goToVaultBtn: "Go to My Vault",
      vaultLinkedBadge: "Linked to Your Encrypted Vault",
    },
    landing: {
      howItWorksTitle: "How Split-Key Zero-Knowledge Protection Works",
      step1Title: "1. Encrypt Locally with Dual-Wrapped DEK",
      step1Desc:
        "Your browser generates a random 256-bit Vault Key and wraps it twice: once with your Master Password, once with a printable 120-bit Emergency Key.",
      step2Title: "2. Print & Store Your A4 Paper Kit",
      step2Desc:
        "Keep the printed QR sheet in a safe place at home. Even if servers are breached, ciphertext cannot be opened without your offline sheet or Master Password.",
      step3Title: "3. Server-Enforced Trusted Access",
      step3Desc:
        "If an emergency occurs, your designated trusted contact (partner, relative, or colleague) requests access. A database trigger enforces a 1–30 day delay while emailing you a safe POST rejection link.",
      previewVaultLabel: "Encrypted Vault · AES-256-GCM",
      previewPaperLabel: "A4 Paper Kit · Split-Key QR",
      previewWaitLabel: "Trusted Contact · 7d Safety Delay",
    },
  },
  fr: {
    auth: {
      forgotPassword: "Mot de passe du compte oublié ?",
      forgotTitle: "Réinitialiser le mot de passe",
      forgotSubtitle:
        "Saisissez votre e-mail pour recevoir un lien de réinitialisation. (Cela ne modifie pas votre mot de passe maître local du coffre.)",
      sendResetLink: "Envoyer le lien",
      resetSentMsg:
        "Lien envoyé ! Vérifiez votre boîte de réception (et vos spams) pour définir un nouveau mot de passe.",
      backToLogin: "Retour à la connexion",
      resetPageTitle: "Nouveau mot de passe du compte",
      resetPageSubtitle: "Choisissez un mot de passe robuste pour votre compte.",
      newPasswordLabel: "Nouveau mot de passe",
      confirmNewPasswordLabel: "Confirmer le mot de passe",
      updatePasswordBtn: "Mettre à jour",
      passwordUpdatedMsg: "Mot de passe mis à jour ! Redirection vers la connexion...",
      passwordMismatch: "Les mots de passe ne correspondent pas ou font moins de 8 caractères.",
      showPassword: "Afficher",
      hidePassword: "Masquer",
      verifyEmailTitle: "Confirmez votre adresse e-mail",
      verifyEmailDesc:
        "Nous avons envoyé un lien de confirmation à l'adresse ci-dessous. Cliquez dessus pour activer votre compte avant de vous connecter.",
      verifyEmailHint: "Vous ne l'avez pas reçu ? Vérifiez vos spams ou renvoyez-le.",
      resendEmailBtn: "Renvoyer l'e-mail de confirmation",
      resendingEmail: "Envoi en cours...",
      resendSuccess: "E-mail de confirmation renvoyé ! Vérifiez votre boîte de réception.",
      alreadyConfirmedBtn: "J'ai confirmé mon e-mail — Connexion",
      alreadyRegisteredMsg:
        "Un compte existe déjà avec cet e-mail. Connectez-vous ou réinitialisez votre mot de passe.",
    },
    recovery: {
      unlockTab: "Mot de passe maître",
      recoverTab: "Oublié ? Clé papier",
      recoverDesc:
        "Mot de passe maître oublié ? Saisissez la clé d'urgence 120 bits de votre fiche A4 imprimée pour déchiffrer votre DEK localement et définir un nouveau mot de passe maître sans rien perdre.",
      emergencyKeyLabel: "Clé d'urgence imprimée (ou JSON QR)",
      newMasterPassLabel: "Nouveau mot de passe maître (10+ car.)",
      confirmNewMasterPassLabel: "Confirmer le nouveau mot de passe maître",
      recoverButton: "Récupérer le coffre et réinitialiser",
      recovering: "Déchiffrement de la DEK...",
      recoverSuccess: "Coffre récupéré et mot de passe maître mis à jour !",
      searchPlaceholder: "Rechercher un service...",
      allCategories: "Tous",
      strengthWeak: "Faible",
      strengthFair: "Moyen",
      strengthStrong: "Robuste",
      menuLabel: "Menu",
      vaultUnlockedBadge: "Ouvert",
      lockQuickBtn: "Verrouiller",
    },
    kitExtra: {
      ownerPlaceholder: "Karim Benali",
      contactPlaceholder: "Sarah (Proche / Contact de confiance)",
      standaloneSignedInWarn:
        "Attention : vous êtes connecté, mais cette page autonome génère une clé hors ligne non liée à votre coffre. Pour imprimer la clé réelle de votre coffre, utilisez « Renouveler la clé papier » depuis Mon Coffre.",
      goToVaultBtn: "Aller à Mon Coffre",
      vaultLinkedBadge: "Lié à votre coffre chiffré",
    },
    landing: {
      howItWorksTitle: "Comment fonctionne la protection Split-Key Zero-Knowledge",
      step1Title: "1. Chiffrement local par DEK double enveloppe",
      step1Desc:
        "Votre navigateur génère une clé 256 bits protégée séparément par votre mot de passe maître et votre clé d'urgence imprimable.",
      step2Title: "2. Imprimez et conservez votre kit A4",
      step2Desc:
        "Gardez la fiche QR en lieu sûr. Même en cas de fuite serveur, vos données restent illisibles sans la fiche papier ou le mot de passe maître.",
      step3Title: "3. Accès de confiance différé côté serveur",
      step3Desc:
        "En cas d'imprévu, votre contact de confiance demande l'accès. Un trigger serveur impose le délai de 1 à 30 jours et vous alerte immédiatement.",
      previewVaultLabel: "Coffre chiffré · AES-256-GCM",
      previewPaperLabel: "Kit Papier A4 · QR Split-Key",
      previewWaitLabel: "Contact de confiance · Délai 7j",
    },
  },
  ar: {
    auth: {
      forgotPassword: "نسيت كلمة مرور الحساب؟",
      forgotTitle: "استعادة كلمة مرور الحساب",
      forgotSubtitle:
        "أدخل بريدك الإلكتروني وسنرسل لك رابطاً آمناً لتعيين كلمة مرور جديدة للحساب. (هذا لا يغيّر ولا يكشف كلمة السر الرئيسية المحلية للخزنة).",
      sendResetLink: "إرسال رابط الاستعادة",
      resetSentMsg:
        "تم إرسال رابط الاستعادة! تحقق من بريدك الوارد (أو الرسائل غير المرغوب فيها) لتعيين كلمة مرور جديدة.",
      backToLogin: "العودة لتسجيل الدخول",
      resetPageTitle: "تعيين كلمة مرور جديدة للحساب",
      resetPageSubtitle: "اختر كلمة مرور قوية لتسجيل الدخول إلى حسابك.",
      newPasswordLabel: "كلمة المرور الجديدة",
      confirmNewPasswordLabel: "تأكيد كلمة المرور الجديدة",
      updatePasswordBtn: "حفظ كلمة المرور الجديدة",
      passwordUpdatedMsg: "تم تحديث كلمة المرور بنجاح! جاري تحويلك لتسجيل الدخول...",
      passwordMismatch: "كلمتا المرور غير متطابقتين أو أقل من 8 أحرف.",
      showPassword: "إظهار",
      hidePassword: "إخفاء",
      verifyEmailTitle: "أكّد بريدك الإلكتروني أولاً",
      verifyEmailDesc:
        "أرسلنا رابط تفعيل إلى بريدك الإلكتروني أدناه. افتح الرسالة واضغط على رابط التأكيد لتفعيل حسابك قبل تسجيل الدخول.",
      verifyEmailHint: "لم تصلك الرسالة؟ تحقق من مجلد الرسائل غير المرغوب فيها (Spam) أو أعد الإرسال.",
      resendEmailBtn: "إعادة إرسال رسالة التأكيد",
      resendingEmail: "جاري إعادة الإرسال...",
      resendSuccess: "تمت إعادة إرسال رسالة التأكيد بنجاح! تحقق من بريدك.",
      alreadyConfirmedBtn: "أكدتُ بريدي — تسجيل الدخول الآن",
      alreadyRegisteredMsg:
        "يوجد حساب مسجّل بهذا البريد مسبقاً. يرجى تسجيل الدخول أو استعادة كلمة المرور.",
    },
    recovery: {
      unlockTab: "كلمة السر الرئيسية",
      recoverTab: "نسيتها؟ استعدها بالبطاقة الورقية",
      recoverDesc:
        "هل نسيت كلمة السر الرئيسية؟ أدخل مفتاح الطوارئ (120-bit) من بطاقة الطوارئ الورقية A4 لفك تغليف مفتاح الخزنة DEK محلياً وتعيين كلمة سر رئيسية جديدة دون فقدان أي بيانات.",
      emergencyKeyLabel: "مفتاح بطاقة الطوارئ الورقية (أو نص QR)",
      newMasterPassLabel: "كلمة السر الرئيسية الجديدة (10 أحرف فأكثر)",
      confirmNewMasterPassLabel: "تأكيد كلمة السر الرئيسية الجديدة",
      recoverButton: "استعادة الخزنة وتعيين كلمة سر جديدة",
      recovering: "جاري فك تغليف DEK وإعادة التغليف...",
      recoverSuccess: "تمت استعادة خزنتك وتحديث كلمة السر الرئيسية بنجاح!",
      searchPlaceholder: "ابحث في الحسابات...",
      allCategories: "الكل",
      strengthWeak: "ضعيفة",
      strengthFair: "متوسطة",
      strengthStrong: "قوية",
      menuLabel: "القائمة",
      vaultUnlockedBadge: "مفتوحة",
      lockQuickBtn: "قفل",
    },
    kitExtra: {
      ownerPlaceholder: "أحمد المنصوري",
      contactPlaceholder: "سارة (شخص موثوق)",
      standaloneSignedInWarn:
        "تنبيه: أنت مسجّل الدخول حالياً، وهذه الصفحة المستقلة تولّد مفتاحاً عشوائياً غير مرتبط بخزنتك. لطباعة بطاقة الطوارئ المرتبطة بخزنتك المشفّرة، افتح «خزنتي» واستخدم «تدوير المفتاح الورقي».",
      goToVaultBtn: "الانتقال إلى خزنتي",
      vaultLinkedBadge: "مرتبط بخزنتك المشفّرة",
    },
    landing: {
      howItWorksTitle: "كيف تعمل الحماية المزدوجة (Split-Key Zero-Knowledge)",
      step1Title: "1. تشفير محلي بمفتاح DEK مزدوج التغليف",
      step1Desc:
        "يولّد متصفحك مفتاح خزنة عشوائياً 256-bit ويغلّفه مرتين: بكلمة السر الرئيسية وبمفتاح بطاقة الطوارئ الورقية.",
      step2Title: "2. اطبع بطاقة الطوارئ A4 واحفظها في مكان آمن",
      step2Desc:
        "حتى لو اخترق أحدهم الخادم، تبقى البيانات مشفرة بالكامل ولا تُفتح بدون الورقة المحفوظة أو كلمة السر الرئيسية.",
      step3Title: "3. وصول طارئ موثوق بفترة أمان يفرضها الخادم",
      step3Desc:
        "عند الضرورة يطلب الشخص الموثوق (شريك أو قريب أو زميل) الوصول، فيفرض الخادم مهلة 1–30 يوماً مع إرسال تنبيه فوري لك ورابط رفض محمي.",
      previewVaultLabel: "خزنة مشفّرة · AES-256-GCM",
      previewPaperLabel: "بطاقة ورقية A4 · رمز QR",
      previewWaitLabel: "شخص موثوق · مهلة 7 أيام",
    },
  },
  es: {
    auth: {
      forgotPassword: "¿Olvidaste la contraseña de tu cuenta?",
      forgotTitle: "Restablecer contraseña",
      forgotSubtitle:
        "Introduce tu correo electrónico para recibir un enlace seguro de restablecimiento. (No modifica tu contraseña maestra local de la bóveda.)",
      sendResetLink: "Enviar enlace",
      resetSentMsg:
        "¡Enlace enviado! Revisa tu bandeja de entrada (y correo no deseado) para elegir una nueva contraseña.",
      backToLogin: "Volver a Iniciar sesión",
      resetPageTitle: "Establecer nueva contraseña",
      resetPageSubtitle: "Elige una contraseña segura para acceder a tu cuenta.",
      newPasswordLabel: "Nueva contraseña",
      confirmNewPasswordLabel: "Confirmar nueva contraseña",
      updatePasswordBtn: "Actualizar contraseña",
      passwordUpdatedMsg: "¡Contraseña actualizada! Redirigiendo...",
      passwordMismatch: "Las contraseñas no coinciden o tienen menos de 8 caracteres.",
      showPassword: "Ver",
      hidePassword: "Ocultar",
      verifyEmailTitle: "Confirma tu correo electrónico",
      verifyEmailDesc:
        "Enviamos un enlace de confirmación al correo abajo. Ábrelo para activar tu cuenta antes de iniciar sesión.",
      verifyEmailHint: "¿No lo recibiste? Revisa spam o reenvíalo abajo.",
      resendEmailBtn: "Reenviar correo de confirmación",
      resendingEmail: "Reenviando...",
      resendSuccess: "¡Correo de confirmación reenviado! Revisa tu bandeja.",
      alreadyConfirmedBtn: "Ya confirmé mi correo — Iniciar sesión",
      alreadyRegisteredMsg:
        "Ya existe una cuenta con este correo. Inicia sesión o restablece tu contraseña.",
    },
    recovery: {
      unlockTab: "Contraseña maestra",
      recoverTab: "¿Olvidada? Usa tu hoja A4",
      recoverDesc:
        "¿Olvidaste tu contraseña maestra? Introduce la clave de emergencia de 120 bits de tu hoja A4 impresa para desenvolver tu DEK localmente y definir una nueva contraseña maestra sin perder datos.",
      emergencyKeyLabel: "Clave de emergencia impresa (o JSON QR)",
      newMasterPassLabel: "Nueva contraseña maestra (10+ caract.)",
      confirmNewMasterPassLabel: "Confirmar nueva contraseña maestra",
      recoverButton: "Recuperar bóveda y cambiar contraseña",
      recovering: "Desenvolviendo DEK...",
      recoverSuccess: "¡Bóveda recuperada y contraseña maestra actualizada!",
      searchPlaceholder: "Buscar servicios...",
      allCategories: "Todo",
      strengthWeak: "Débil",
      strengthFair: "Media",
      strengthStrong: "Fuerte",
      menuLabel: "Menú",
      vaultUnlockedBadge: "Abierta",
      lockQuickBtn: "Bloquear",
    },
    kitExtra: {
      ownerPlaceholder: "Carlos Mendoza",
      contactPlaceholder: "Sara (Contacto de confianza)",
      standaloneSignedInWarn:
        "Aviso: has iniciado sesión y esta página independiente genera una clave no vinculada a tu bóveda. Para imprimir la hoja vinculada a tu bóveda cifrada, usa 'Rotar clave impresa' desde Mi Bóveda.",
      goToVaultBtn: "Ir a Mi Bóveda",
      vaultLinkedBadge: "Vinculado a tu bóveda cifrada",
    },
    landing: {
      howItWorksTitle: "Cómo funciona la protección Split-Key Zero-Knowledge",
      step1Title: "1. Cifrado local con DEK de doble envoltura",
      step1Desc:
        "Tu navegador genera una clave DEK aleatoria de 256 bits envuelta por tu contraseña maestra y por tu clave impresa sin conexión.",
      step2Title: "2. Imprime y guarda tu hoja A4 en un lugar seguro",
      step2Desc:
        "Guarda el kit QR en un lugar seguro. Ni siquiera una brecha del servidor permite leer tus claves sin la hoja o tu contraseña maestra.",
      step3Title: "3. Acceso de confianza con espera en servidor",
      step3Desc:
        "En una emergencia, tu contacto designado solicita acceso. Un trigger impone 1–30 días de espera mientras recibes un enlace POST de rechazo.",
      previewVaultLabel: "Bóveda cifrada · AES-256-GCM",
      previewPaperLabel: "Kit Papel A4 · QR Split-Key",
      previewWaitLabel: "Contacto · Espera 7 días",
    },
  },
};
