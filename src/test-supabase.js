
import { supabase } from "./lib/supabase.js";

// =====================================================
// اختبار الاتصال بقاعدة البيانات
// =====================================================

export async function testConnection() {
  const { data, error } = await supabase
    .from("categories")
    .select("id")
    .limit(1);

  if (error) {
    throw new Error(`فشل الاتصال بقاعدة البيانات: ${error.message}`);
  }

  return {
    success: true,
    message: "الاتصال بقاعدة البيانات ناجح",
    resultsCount: data.length,
  };
}

// =====================================================
// اختبار جلسة المستخدم وصلاحية المدير
// =====================================================

export async function testAdminAccess() {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) {
    throw new Error(`خطأ في قراءة الجلسة: ${sessionError.message}`);
  }

  if (!session) {
    return {
      loggedIn: false,
      isAdmin: false,
      message: "لا يوجد مستخدم مسجل الدخول",
    };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(`تعذر التحقق من المستخدم: ${userError.message}`);
  }

  const role = session.user.app_metadata?.role || "غير محدد";

  return {
    loggedIn: true,
    isAdmin: role === "admin",
    email: user.email,
    role,
    message:
      role === "admin"
        ? "تم التحقق من صلاحية المدير"
        : "المستخدم مسجل الدخول لكنه لا يحمل صلاحية المدير",
  };
}

// =====================================================
// تشغيل الاختبارات
// =====================================================

export async function runSupabaseTests() {
  const connection = await testConnection();
  const admin = await testAdminAccess();

  return {
    connection,
    admin,
    success: connection.success && admin.isAdmin,
  };
}

