"use client";

// Interface text for mobile-number verification (one-time codes), mobile sign-in and the
// sign-up steps. Same pattern as ./strings.ts.
import type { AuthError } from "@/lib/auth";
import { useLocale } from "@/lib/i18n";

const en = {
  // verification panel
  "otp.sentSms": "We sent a 6-digit code by SMS to",
  "otp.sentWa": "We sent a 6-digit code on WhatsApp to",
  "otp.codeLabel": "Verification code",
  "otp.expiresNote": "The code works for 5 minutes.",
  "otp.checking": "Checking the code…",
  "otp.verified": "Number verified",
  "otp.wrong": "That code isn't right. You have {n} tries left.",
  "otp.wrongTwo": "That code isn't right. You have 2 tries left.",
  "otp.wrongOne": "That code isn't right. You have 1 try left.",
  "otp.expired": "This code has expired. Send a new one.",
  "otp.locked": "Too many wrong tries. Send a new code.",
  "otp.cooldown": "Wait {s} seconds before asking for another code.",
  "otp.tooMany": "You've asked for too many codes. Try again in {m} minutes.",
  "otp.resendIn": "Resend code in {t}",
  "otp.resend": "Resend code",
  "otp.resent": "We sent a new code.",
  "otp.viaWa": "Send by WhatsApp instead",
  "otp.viaSms": "Send by SMS instead",
  "otp.change": "Change number",
  "otp.showAgain": "Show the code message again",
  "otp.phoneHint": "We'll send a code to confirm this number.",

  // simulated phone notification
  "otp.app.sms": "Messages",
  "otp.app.wa": "WhatsApp",
  "otp.now": "now",
  "otp.sender": "Insta Gym",
  "otp.body": "{code} is your Insta Gym verification code. It expires in 5 minutes. Don't share it with anyone.",
  "otp.fill": "Fill code",
  "otp.dismiss": "Dismiss message",
  "otp.demoSms": "Demo: no real SMS is sent.",
  "otp.demoWa": "Demo: no real WhatsApp message is sent.",
  "otp.banner": "New message from Insta Gym",

  // badges
  "otp.badge": "Verified",
  "otp.notVerified": "Not verified",

  // checkout dialog
  "otp.dialogTitle": "Verify your mobile number",
  "otp.dialogBody": "We confirm the number before your order so the courier can reach you.",
  "otp.close": "Close",
  "co.verify": "Verify",
  "co.verifyHint": "We'll send a code to confirm this number before you order.",
  "co.verifiedHint": "Order updates and the courier's call go to this number.",

  // sign in with mobile
  "li.tabs": "How to sign in",
  "li.tab.mobile": "Mobile number",
  "li.tab.email": "Email",
  "li.mobileHint": "We'll send you a 6-digit code. No password needed.",
  "li.sendCode": "Send code",
  "li.signingIn": "Signing you in…",
  "li.createTitle": "Create your account",
  "li.createBody": "No account uses this number yet. It's verified, so add your name and email to finish:",
  "li.createSubmit": "Create account",
  "li.useOther": "Use a different number",

  // sign-up steps
  "su.steps": "Sign-up steps",
  "su.step.details": "Details",
  "su.step.verify": "Verify",
  "su.step.address": "Address",
  "su.verifyTitle": "Verify your mobile",
  "su.continue": "Continue",
  "su.creating": "Creating your account…",
  "su.addressTitle": "Add a delivery address",
  "su.addressBody": "Save it now and checkout fills it in for you. You can add more addresses later.",
  "su.saveAddress": "Save address",
  "su.skip": "Skip for now",
  "su.welcome": "Your account is ready, {name}.",

  // profile
  "pf.phoneHint": "Sign-in codes and order updates go to this number.",
  "pf.verifyNow": "Verify number",
  "pf.change": "Change number",
  "pf.newNumber": "New mobile number",
  "pf.sendCode": "Send code",
  "pf.cancel": "Cancel",
  "pf.phoneSaved": "Mobile number verified and saved.",
  "pf.same": "That's already your number.",
  "pf.addPassword": "Add a password",
  "pf.addPasswordBody": "You sign in with a code sent to your mobile. Add a password to also sign in with your email.",
  "pf.addPasswordSubmit": "Add password",
  "pf.passwordAdded": "Password added. You can now sign in with your email too.",

  // auth errors by code
  "err.email-taken": "An account with this email already exists. Sign in instead.",
  "err.phone-taken": "An account already uses this mobile number. Sign in with it instead.",
  "err.no-account": "No account uses this mobile number yet.",
  "err.bad-credentials": "That email and password don't match. Check both and try again.",
  "err.password-short": "Use at least 8 characters.",
  "err.no-password": "This account signs in with a mobile number. Use the Mobile number tab.",
  "err.verification-expired": "Your verification has expired. Send a new code and try again.",
  "err.signed-out": "Sign in again to continue.",
};

export type OtpKey = keyof typeof en;

const ar: Record<OtpKey, string> = {
  "otp.sentSms": "أرسلنا رمزًا من 6 أرقام برسالة نصية إلى",
  "otp.sentWa": "أرسلنا رمزًا من 6 أرقام عبر واتساب إلى",
  "otp.codeLabel": "رمز التحقق",
  "otp.expiresNote": "الرمز صالح لمدة 5 دقائق.",
  "otp.checking": "جارٍ التحقق من الرمز…",
  "otp.verified": "تم التحقق من الرقم",
  "otp.wrong": "الرمز غير صحيح. لديك {n} محاولات متبقية.",
  "otp.wrongTwo": "الرمز غير صحيح. لديك محاولتان متبقيتان.",
  "otp.wrongOne": "الرمز غير صحيح. لديك محاولة واحدة متبقية.",
  "otp.expired": "انتهت صلاحية هذا الرمز. اطلب رمزًا جديدًا.",
  "otp.locked": "محاولات خاطئة كثيرة. اطلب رمزًا جديدًا.",
  "otp.cooldown": "انتظر {s} ث قبل طلب رمز آخر.",
  "otp.tooMany": "طلبت رموزًا كثيرة. حاول مرة أخرى بعد {m} د.",
  "otp.resendIn": "إعادة إرسال الرمز بعد {t}",
  "otp.resend": "إعادة إرسال الرمز",
  "otp.resent": "أرسلنا رمزًا جديدًا.",
  "otp.viaWa": "أرسله عبر واتساب بدلًا من ذلك",
  "otp.viaSms": "أرسله برسالة نصية بدلًا من ذلك",
  "otp.change": "تغيير الرقم",
  "otp.showAgain": "عرض رسالة الرمز مرة أخرى",
  "otp.phoneHint": "سنرسل رمزًا لتأكيد هذا الرقم.",

  "otp.app.sms": "الرسائل",
  "otp.app.wa": "واتساب",
  "otp.now": "الآن",
  "otp.sender": "إنستا جيم",
  "otp.body": "رمز التحقق الخاص بك في إنستا جيم هو {code}. ينتهي خلال 5 دقائق. لا تشاركه مع أي شخص.",
  "otp.fill": "تعبئة الرمز",
  "otp.dismiss": "إغلاق الرسالة",
  "otp.demoSms": "نسخة تجريبية: لا تُرسل رسالة نصية حقيقية.",
  "otp.demoWa": "نسخة تجريبية: لا تُرسل رسالة واتساب حقيقية.",
  "otp.banner": "رسالة جديدة من إنستا جيم",

  "otp.badge": "تم التحقق",
  "otp.notVerified": "لم يتم التحقق",

  "otp.dialogTitle": "تحقق من رقم جوالك",
  "otp.dialogBody": "نتحقق من الرقم قبل الطلب ليتمكن المندوب من الوصول إليك.",
  "otp.close": "إغلاق",
  "co.verify": "تحقق",
  "co.verifyHint": "سنرسل رمزًا لتأكيد هذا الرقم قبل إتمام الطلب.",
  "co.verifiedHint": "تصلك تحديثات الطلب واتصال المندوب على هذا الرقم.",

  "li.tabs": "طريقة تسجيل الدخول",
  "li.tab.mobile": "رقم الجوال",
  "li.tab.email": "البريد الإلكتروني",
  "li.mobileHint": "سنرسل إليك رمزًا من 6 أرقام. لا حاجة لكلمة مرور.",
  "li.sendCode": "إرسال الرمز",
  "li.signingIn": "جارٍ تسجيل دخولك…",
  "li.createTitle": "أنشئ حسابك",
  "li.createBody": "لا يوجد حساب بهذا الرقم بعد. تم التحقق من الرقم، فأضف اسمك وبريدك الإلكتروني لإكمال التسجيل:",
  "li.createSubmit": "إنشاء الحساب",
  "li.useOther": "استخدام رقم آخر",

  "su.steps": "خطوات التسجيل",
  "su.step.details": "البيانات",
  "su.step.verify": "التحقق",
  "su.step.address": "العنوان",
  "su.verifyTitle": "تحقق من رقم جوالك",
  "su.continue": "متابعة",
  "su.creating": "جارٍ إنشاء حسابك…",
  "su.addressTitle": "أضف عنوان التوصيل",
  "su.addressBody": "احفظه الآن وستتم تعبئته تلقائيًا عند الدفع. يمكنك إضافة عناوين أخرى لاحقًا.",
  "su.saveAddress": "حفظ العنوان",
  "su.skip": "تخطَّ الآن",
  "su.welcome": "حسابك جاهز يا {name}.",

  "pf.phoneHint": "تصل رموز الدخول وتحديثات الطلبات إلى هذا الرقم.",
  "pf.verifyNow": "تحقق من الرقم",
  "pf.change": "تغيير الرقم",
  "pf.newNumber": "رقم الجوال الجديد",
  "pf.sendCode": "إرسال الرمز",
  "pf.cancel": "إلغاء",
  "pf.phoneSaved": "تم التحقق من رقم الجوال وحفظه.",
  "pf.same": "هذا هو رقمك الحالي.",
  "pf.addPassword": "إضافة كلمة مرور",
  "pf.addPasswordBody": "تسجّل الدخول برمز يصل إلى جوالك. أضف كلمة مرور لتسجّل الدخول ببريدك الإلكتروني أيضًا.",
  "pf.addPasswordSubmit": "إضافة كلمة المرور",
  "pf.passwordAdded": "تمت إضافة كلمة المرور. يمكنك الآن تسجيل الدخول ببريدك الإلكتروني أيضًا.",

  "err.email-taken": "يوجد حساب بهذا البريد الإلكتروني. سجّل الدخول بدلًا من ذلك.",
  "err.phone-taken": "يوجد حساب يستخدم رقم الجوال هذا. سجّل الدخول به بدلًا من ذلك.",
  "err.no-account": "لا يوجد حساب بهذا الرقم بعد.",
  "err.bad-credentials": "البريد الإلكتروني وكلمة المرور غير متطابقين. تحقق منهما وحاول مجددًا.",
  "err.password-short": "استخدم 8 أحرف على الأقل.",
  "err.no-password": "هذا الحساب يسجّل الدخول برقم الجوال. استخدم تبويب رقم الجوال.",
  "err.verification-expired": "انتهت صلاحية التحقق. اطلب رمزًا جديدًا وحاول مجددًا.",
  "err.signed-out": "سجّل الدخول مرة أخرى للمتابعة.",
};

export function useOtpText() {
  const { locale } = useLocale();
  const dict = locale === "ar" ? ar : en;
  const o = (key: OtpKey, vars?: Record<string, string | number>) => {
    let s: string = dict[key] ?? en[key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
  /** Translated message for a failed auth call. */
  const authError = (code: AuthError) => o(`err.${code}` as OtpKey);
  return { o, authError, locale };
}

export type OtpText = ReturnType<typeof useOtpText>["o"];
