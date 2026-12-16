const RAW_TECH_PATTERN =
  /^(http\s*\d+|status\s*\d+|error\s*\d*|typeerror|referenceerror|syntaxerror|failed to fetch|networkerror|econnrefused|enotfound|err_)/i;

function isTechnicalLabel(text) {
  const cleaned = String(text || "").trim();
  if (!cleaned) return true;
  if (RAW_TECH_PATTERN.test(cleaned)) return true;
  if (/^\d{3}$/.test(cleaned)) return true;
  return false;
}

export function buildFriendlyError(err, lang = "ar") {
  const isAr = lang === "ar";
  const status = Number(err?.status ?? 0);
  const backendMessage = String(err?.message || "").trim();
  const hasCleanBackendMessage =
    backendMessage && !isTechnicalLabel(backendMessage);

  if (
    status === 0 ||
    /failed to fetch|networkerror|econnrefused|enotfound|connect|reach/i.test(backendMessage)
  ) {
    return {
      title: isAr ? "تعذر الوصول إلى الخدمة" : "Connection Unavailable",
      cause: isAr
        ? "لم نتمكن من الاتصال بخادم شطبلي في الوقت الحالي."
        : "We could not reach the Shatably server right now.",
      solution: isAr
        ? "تأكد من اتصالك بالإنترنت وأن خادم النظام يعمل، ثم أعد المحاولة."
        : "Check your internet connection and make sure the server is running, then try again.",
    };
  }

  if (status >= 500) {
    return {
      title: isAr ? "مشكلة في الخادم" : "Server Issue",
      cause: isAr
        ? "يوجد حالياً مشكلة في الخادم حالت دون إتمام طلبك."
        : "There is currently a server issue preventing your request from completing.",
      solution: isAr
        ? "انتظر لحظات ثم أعد المحاولة، وإذا استمرت المشكلة تواصل مع الدعم الفني."
        : "Wait a moment and try again, or contact support if the issue continues.",
    };
  }

  if (status === 400 || status === 422) {
    return {
      title: isAr ? "يرجى مراجعة البيانات" : "Check Your Details",
      cause: hasCleanBackendMessage
        ? backendMessage
        : isAr
          ? "بعض البيانات المدخلة غير مكتملة أو مكتوبة بصيغة غير مناسبة."
          : "Some entered details are incomplete or not in the expected format.",
      solution: isAr
        ? "راجع الحقول المطلوبة وتأكد من صحة البيانات، ثم أعد الإرسال."
        : "Review the required fields and make sure your entries are valid, then submit again.",
    };
  }

  if (status === 401) {
    return {
      title: isAr ? "يلزم تسجيل الدخول" : "Sign In Required",
      cause: isAr
        ? "بيانات الدخول غير صحيحة أو انتهت صلاحية جلستك الحالية."
        : "Your sign-in details were incorrect or your session has expired.",
      solution: isAr
        ? "تأكد من البريد الإلكتروني وكلمة المرور، أو سجّل دخولك من جديد للمتابعة."
        : "Check your email and password, or sign in again to continue.",
    };
  }

  if (status === 403) {
    return {
      title: isAr ? "إجراء غير متاح لحسابك" : "Action Not Permitted",
      cause: hasCleanBackendMessage
        ? backendMessage
        : isAr
          ? "حسابك الحالي لا يملك صلاحية تنفيذ هذا الإجراء."
          : "Your current account does not have permission for this action.",
      solution: isAr
        ? "تأكد من نوع الحساب المسجل به أو تواصل مع الإدارة إذا كنت تحتاج صلاحية إضافية."
        : "Check the account role you are using or contact an administrator for access.",
    };
  }

  if (status === 404) {
    return {
      title: isAr ? "المحتوى غير متاح" : "Not Available",
      cause: hasCleanBackendMessage
        ? backendMessage
        : isAr
          ? "العنصر أو الخدمة المطلوبة غير متوفرة حالياً."
          : "The requested item or service is not available right now.",
      solution: isAr
        ? "حدّث الصفحة أو ارجع إلى القائمة الرئيسية، وتأكد من تشغيل الخادم بشكل سليم."
        : "Refresh the page or return to the main view, and verify that the server is running.",
    };
  }

  if (status === 409) {
    return {
      title: isAr ? "البيانات مسجلة أو متعارضة" : "Already Exists or Conflict",
      cause: hasCleanBackendMessage
        ? backendMessage
        : isAr
          ? "يوجد بالفعل سجل بنفس البيانات أو تم تحديث الحالة مسبقاً."
          : "An entry with these details already exists or its status was updated.",
      solution: isAr
        ? "استخدم بريداً إلكترونياً أو رقم هاتف مختلفاً، أو حدّث البيانات لعرض أحدث حالة."
        : "Try a different email or phone number, or refresh to view the latest status.",
    };
  }

  return {
    title: isAr ? "تعذر إتمام العملية" : "Could Not Complete Request",
    cause: hasCleanBackendMessage
      ? backendMessage
      : isAr
        ? "حدث عارض أثناء تنفيذ طلبك ولم يكتمل كما هو متوقع."
        : "Something went wrong while processing your request.",
    solution: isAr
      ? "أعد المحاولة بعد قليل، وإذا تكرر الأمر يمكنك تحديث الصفحة."
      : "Please try again shortly, or refresh the page if the problem persists.",
  };
}
