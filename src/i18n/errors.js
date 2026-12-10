// Server and client messages arrive in English. This turns the ones a user can
// actually hit into Arabic; anything unknown keeps the original text.
const ar = {
  'Wrong email/username or password': 'البريد أو اسم المستخدم أو كلمة المرور غير صحيحة',
  'Email not verified': 'لازم تأكد بريدك الإلكتروني الأول',
  'Email already exists': 'البريد ده مسجل بالفعل',
  'Username already exists': 'اسم المستخدم ده محجوز بالفعل',
  'User not found': 'مفيش حساب بالبيانات دي',
  'Already verified': 'الحساب متأكد بالفعل',
  'Code expired, request a new one': 'الكود انتهت صلاحيته، اطلب كود جديد',
  'Too many attempts, request a new code': 'محاولات كتير، اطلب كود جديد',
  'Wrong code': 'الكود غير صحيح',
  'Reset link is invalid or expired': 'رابط الاستعادة غير صالح أو انتهت صلاحيته',
  'Server error': 'حصل خطأ في السيرفر، جرب تاني',
  'Validation error': 'فيه بيانات ناقصة أو غير صحيحة',
  'Invalid id': 'معرّف غير صحيح',
  'Invalid JSON body': 'البيانات المرسلة غير صحيحة',
  'Hotel not found': 'الفندق مش موجود',
  'Plan not found': 'الخطة مش موجودة',
  'Admin access only': 'الصفحة دي لمدير الموقع فقط',
  'A place with this name already exists': 'فيه مكان بنفس الاسم بالفعل',
  'A hotel with this name already exists': 'فيه فندق بنفس الاسم بالفعل',
  'Place not found': 'المكان مش موجود',
  'Cannot reach the server, try again later': 'مش قادرين نوصل للسيرفر، جرب تاني',
  'Letters, numbers, _ . - only': 'حروف وأرقام و _ . - فقط',
  'Code is 6 digits': 'الكود 6 أرقام',
  'Itinerary days must match days': 'عدد أيام البرنامج لازم يساوي عدد الأيام',
  'Nothing to update': 'مفيش حاجة تتعدل',
  'Failed to fetch': 'مش قادرين نوصل للسيرفر، جرب تاني',
}

export function errorText(error, lang) {
  const message = (typeof error === 'string' ? error : error?.message) || ''
  if (lang !== 'ar' || !message) return message
  if (ar[message]) return ar[message]
  const failed = message.match(/^Request failed \((\d{3})\)$/)
  if (failed) return `فشل الطلب (${failed[1]})، جرب تاني`
  if (message.startsWith('Route not found')) return 'الصفحة المطلوبة غير موجودة'
  if (message.startsWith('City not supported')) return 'المدينة دي غير مدعومة حاليًا'
  if (/must be at least|Too small|at least \d+ character/i.test(message)) return 'البيانات المدخلة ناقصة، راجع الحقول'
  return message
}
