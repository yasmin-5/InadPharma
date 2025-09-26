import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';

const enTranslations = {
  "sidebar": {
    "title": "Inadprojects flow",
    "projects": "Projects",
    "teams": "Teams",
    "export": "Export to Sheets",
    "darkMode": "Dark Mode",
    "lightMode": "Light Mode",
    "language": "Language"
  },
  "header": {
    "selectList": "Select a list",
    "manageTasks": "Manage your tasks efficiently.",
    "generateTasks": "Generate Tasks",
    "filters": {
      "all": "All Tasks",
      "overdue": "Overdue",
      "today": "Due Today",
      "week": "Due This Week",
      "none": "No Due Date"
    }
  },
  "views": {
    "dashboard": "Dashboard",
    "board": "Board",
    "table": "Table",
    "calendar": "Calendar",
    "mindmap": "Mind Map",
    "gantt": "Gantt",
    "timeline": "Timeline",
    "workload": "Workload"
  },
  "calendar": {
      "days": ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  },
  "taskModal": {
    "subtaskOf": "Sub-task of:",
    "description": "DESCRIPTION",
    "descriptionPlaceholder": "Add a more detailed description...",
    "dependsOn": "DEPENDS ON",
    "blocking": "BLOCKING",
    "selectDependency": "Select a task to depend on...",
    "subtasks": "SUB-TASKS",
    "addSubtaskPlaceholder": "Add a new sub-task...",
    "add": "Add",
    "attachments": "ATTACHMENTS",
    "addAttachment": "Add Attachment",
    "comments": "COMMENTS",
    "writeCommentPlaceholder": "Write a comment...",
    "comment": "Comment",
    "status": "Status",
    "priority": "Priority",
    "assignees": "Assignees",
    "dueDate": "Due Date",
    "attachmentForm": {
      "namePlaceholder": "Attachment name",
      "urlPlaceholder": "https://...",
      "cancel": "Cancel"
    }
  },
  "taskCard": {
    "blockedTooltip": "This task is blocked by another task."
  },
  "boardView": {
    "dropHint": "Drop tasks here"
  },
  "tableView": {
    "task": "Task",
    "assignees": "Assignees",
    "status": "Status",
    "priority": "Priority",
    "dueDate": "Due Date",
    "noDueDate": "No due date"
  },
  "fab": {
    "logProgress": "Log Progress",
    "newTask": "New Task",
    "newProject": "New Project",
    "addItem": "Add new item"
  },
  "formModal": {
    "newProjectTitle": "Create New Project",
    "newTaskTitle": "Create New Task",
    "logProgressTitle": "Log Progress Update",
    "projectName": "Project Name",
    "projectDescription": "Project Description",
    "projectCharter": "Project Charter (Google Doc Link)",
    "projectAssets": "Initial Assets (Google Drive Link)",
    "taskTitle": "Task Title",
    "list": "List",
    "priority": "Priority",
    "assignees": "Assignees",
    "dueDate": "Due Date",
    "attachmentOptional": "Attachment (Optional)",
    "attachmentName": "Attachment Name",
    "attachmentNamePlaceholder": "e.g., Design Mockup",
    "attachmentLink": "Attachment Link",
    "selectTask": "Select Task",
    "selectTaskPlaceholder": "-- Choose a task --",
    "progressUpdate": "Progress Update",
    "proofOfWorkOptional": "Proof of Work (Optional)",
    "fileName": "File Name",
    "fileNamePlaceholder": "e.g., Final Report",
    "fileLink": "File Link (Google Drive)",
    "cancel": "Cancel",
    "submit": "Submit"
  },
  "generateTasksModal": {
      "title": "Generate Tasks with AI",
      "promptLabel": "Describe your goal or start from a template",
      "promptPlaceholder": "e.g., Launch a new marketing campaign for our Q3 product",
      "error": "Failed to generate tasks. Please try again.",
      "generating": "Generating tasks...",
      "suggestedTasks": "Suggested Tasks:",
      "dependencies": "Depends on:",
      "cancel": "Cancel",
      "generate": "Generate",
      "generatingButton": "Generating...",
      "addSelected": "Add Selected Tasks"
  },
  "dashboard": {
    "totalTasks": "Total Tasks",
    "inProgress": "In Progress",
    "completed": "Completed",
    "overdue": "Overdue",
    "tasksByStatus": "Tasks by Status",
    "upcomingTasks": "Upcoming Tasks",
    "noUpcomingTasks": "No upcoming tasks assigned to you."
  }
};

const arTranslations = {
  "sidebar": {
    "title": "Inadprojects flow",
    "projects": "المشاريع",
    "teams": "الفرق",
    "export": "تصدير إلى Sheets",
    "darkMode": "الوضع الداكن",
    "lightMode": "الوضع الفاتح",
    "language": "اللغة"
  },
  "header": {
    "selectList": "اختر قائمة",
    "manageTasks": "أدر مهامك بكفاءة.",
    "generateTasks": "إنشاء مهام",
    "filters": {
      "all": "كل المهام",
      "overdue": "متأخرة",
      "today": "تستحق اليوم",
      "week": "تستحق هذا الأسبوع",
      "none": "بدون تاريخ استحقاق"
    }
  },
  "views": {
    "dashboard": "لوحة التحكم",
    "board": "لوحة",
    "table": "جدول",
    "calendar": "تقويم",
    "mindmap": "خريطة ذهنية",
    "gantt": "جانت",
    "timeline": "الجدول الزمني",
    "workload": "حجم العمل"
  },
  "calendar": {
      "days": ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]
  },
  "taskModal": {
    "subtaskOf": "مهمة فرعية لـ:",
    "description": "الوصف",
    "descriptionPlaceholder": "أضف وصفًا أكثر تفصيلاً...",
    "dependsOn": "تعتمد على",
    "blocking": "تعيق",
    "selectDependency": "اختر مهمة لتعتمد عليها...",
    "subtasks": "المهام الفرعية",
    "addSubtaskPlaceholder": "أضف مهمة فرعية جديدة...",
    "add": "إضافة",
    "attachments": "المرفقات",
    "addAttachment": "إضافة مرفق",
    "comments": "التعليقات",
    "writeCommentPlaceholder": "اكتب تعليقًا...",
    "comment": "تعليق",
    "status": "الحالة",
    "priority": "الأولوية",
    "assignees": "المكلفون",
    "dueDate": "تاريخ الاستحقاق",
     "attachmentForm": {
      "namePlaceholder": "اسم المرفق",
      "urlPlaceholder": "https://...",
      "cancel": "إلغاء"
    }
  },
  "taskCard": {
    "blockedTooltip": "هذه المهمة معاقة بمهمة أخرى."
  },
  "boardView": {
    "dropHint": "أسقط المهام هنا"
  },
  "tableView": {
    "task": "المهمة",
    "assignees": "المكلفون",
    "status": "الحالة",
    "priority": "الأولوية",
    "dueDate": "تاريخ الاستحقاق",
    "noDueDate": "لا يوجد تاريخ استحقاق"
  },
  "fab": {
    "logProgress": "تسجيل التقدم",
    "newTask": "مهمة جديدة",
    "newProject": "مشروع جديد",
    "addItem": "إضافة عنصر جديد"
  },
  "formModal": {
    "newProjectTitle": "إنشاء مشروع جديد",
    "newTaskTitle": "إنشاء مهمة جديدة",
    "logProgressTitle": "تسجيل تحديث التقدم",
    "projectName": "اسم المشروع",
    "projectDescription": "وصف المشروع",
    "projectCharter": "ميثاق المشروع (رابط مستند Google)",
    "projectAssets": "الأصول الأولية (رابط Google Drive)",
    "taskTitle": "عنوان المهمة",
    "list": "قائمة",
    "priority": "الأولوية",
    "assignees": "المكلفون",
    "dueDate": "تاريخ الاستحقاق",
    "attachmentOptional": "مرفق (اختياري)",
    "attachmentName": "اسم المرفق",
    "attachmentNamePlaceholder": "مثال: نموذج تصميم",
    "attachmentLink": "رابط المرفق",
    "selectTask": "اختر مهمة",
    "selectTaskPlaceholder": "-- اختر مهمة --",
    "progressUpdate": "تحديث التقدم",
    "proofOfWorkOptional": "إثبات العمل (اختياري)",
    "fileName": "اسم الملف",
    "fileNamePlaceholder": "مثال: التقرير النهائي",
    "fileLink": "رابط الملف (Google Drive)",
    "cancel": "إلغاء",
    "submit": "إرسال"
  },
    "generateTasksModal": {
      "title": "إنشاء المهام بالذكاء الاصطناعي",
      "promptLabel": "صف هدفك أو ابدأ من قالب",
      "promptPlaceholder": "مثال: إطلاق حملة تسويقية جديدة لمنتج الربع الثالث",
      "error": "فشل في إنشاء المهام. يرجى المحاولة مرة أخرى.",
      "generating": "جاري إنشاء المهام...",
      "suggestedTasks": "المهام المقترحة:",
      "dependencies": "تعتمد على:",
      "cancel": "إلغاء",
      "generate": "إنشاء",
      "generatingButton": "جاري الإنشاء...",
      "addSelected": "إضافة المهام المحددة"
  },
  "dashboard": {
    "totalTasks": "إجمالي المهام",
    "inProgress": "قيد التنفيذ",
    "completed": "مكتملة",
    "overdue": "متأخرة",
    "tasksByStatus": "المهام حسب الحالة",
    "upcomingTasks": "المهام القادمة",
    "noUpcomingTasks": "لا توجد مهام قادمة مخصصة لك."
  }
};

type Language = 'en' | 'ar';
type Translations = typeof enTranslations;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Translations> = {
  en: enTranslations,
  ar: arTranslations,
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const getNestedValue = (obj: any, key: string): string => {
    return key.split('.').reduce((acc, part) => acc && acc[part], obj) || key;
};

// FIX: Changed component props to use React.PropsWithChildren to resolve type error in App.tsx.
export const LanguageProvider = ({ children }: React.PropsWithChildren) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const storedLang = localStorage.getItem('language') as Language | null;
    return storedLang || 'en';
  });

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };
  
  const t = useCallback((key: string): string => {
    return getNestedValue(translations[language], key);
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
