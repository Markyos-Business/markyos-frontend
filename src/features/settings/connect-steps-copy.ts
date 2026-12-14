/**
 * Step-by-step setup for each AI app (ticket 14 Dec 2026: ChatGPT asked for
 * fields the old one-line hint didn't explain). Two ways in: the sign-in
 * address (OAuth: the person signs in to Markyos and picks a brand) and the
 * owner's secret link (no sign-in). Checked against OpenAI's "Add custom MCP
 * server" guide and Claude's "custom connectors using remote MCP" article,
 * 14 Dec 2026; both apps rename menus often, so the steps name what to look
 * for as well as where.
 */
export type ConnectApp = "chatgpt" | "claude";
export type ConnectMode = "signin" | "link";

type Steps = {
  title: string;
  tabs: Record<ConnectApp, string>;
  switchLabel: string;
  needs: string;
  steps: Record<ConnectApp, Record<ConnectMode, string[]>>;
  needsText: Record<ConnectApp, string>;
  check: Record<ConnectApp, Record<ConnectMode, string>>;
  checkTitle: string;
};

const en: Steps = {
  title: "Step by step",
  tabs: { chatgpt: "ChatGPT", claude: "Claude" },
  switchLabel: "AI app",
  needs: "You need",
  needsText: {
    chatgpt: "ChatGPT on the web (chatgpt.com). In a Business, Enterprise or Edu workspace, an admin may need to allow custom MCP servers first.",
    claude: "A Claude plan that allows custom connectors. On Team or Enterprise, an owner of your Claude organisation adds the connector once in Organization settings → Connectors; members then just click Connect.",
  },
  steps: {
    chatgpt: {
      signin: [
        "Open chatgpt.com/plugins, select the + button, then “Add custom MCP server”.",
        "Name: Markyos. Description (optional): “Our brand's strategy, voice and identity”.",
        "Connection → Server URL: paste the address above.",
        "Authentication: choose OAuth. Leave any client ID and secret empty: ChatGPT registers itself with Markyos.",
        "Read the warning, select “I understand and want to continue”, then “Create as a plugin”.",
        "Install the plugin. When ChatGPT asks you to sign in, Markyos opens: sign in, choose this brand and select Allow.",
      ],
      link: [
        "Open chatgpt.com/plugins, select the + button, then “Add custom MCP server”.",
        "Name: Markyos. Description (optional): “Our brand's strategy, voice and identity”.",
        "Connection → Server URL: paste the link you just copied.",
        "Authentication: choose No authentication. The link itself is the key, so keep it private.",
        "Read the warning, select “I understand and want to continue”, then “Create as a plugin”, and install it.",
      ],
    },
    claude: {
      signin: [
        "In Claude, open Customize (or Settings) → Connectors, select Add, then “Add custom connector”.",
        "Name: Markyos. Remote MCP server URL: paste the address above.",
        "Authentication: keep what Claude detects (OAuth or “Sign in”). Leave Advanced settings, including client ID and secret, empty.",
        "Select Add, then Connect. Markyos opens: sign in, choose this brand and select Allow.",
      ],
      link: [
        "In Claude, open Customize (or Settings) → Connectors, select Add, then “Add custom connector”.",
        "Name: Markyos. Remote MCP server URL: paste the link you just copied.",
        "Authentication: choose No sign-in. The link itself is the key, so keep it private.",
        "Select Add. If Claude shows Connect, select it; no Markyos sign-in follows.",
      ],
    },
  },
  checkTitle: "Check it worked",
  check: {
    chatgpt: {
      signin: "In a new chat, type @, choose Markyos and ask “Read the brand overview from Markyos”. ChatGPT is listed under Connected AI apps here. A change it proposes asks you to confirm in ChatGPT, then waits in Drafts.",
      link: "In a new chat, type @, choose Markyos and ask “Read the brand overview from Markyos”. This link's “Last read” here updates.",
    },
    claude: {
      signin: "In a new chat, turn Markyos on in the tools menu and ask “Read the brand overview from Markyos”. Claude is listed under Connected AI apps here. A change it proposes waits in Drafts.",
      link: "In a new chat, turn Markyos on in the tools menu and ask “Read the brand overview from Markyos”. This link's “Last read” here updates.",
    },
  },
};

const ar: Steps = {
  title: "خطوة بخطوة",
  tabs: { chatgpt: "ChatGPT", claude: "Claude" },
  switchLabel: "تطبيق الذكاء الاصطناعي",
  needs: "تحتاج إلى",
  needsText: {
    chatgpt: "‏ChatGPT على الويب (chatgpt.com). في مساحات Business وEnterprise وEdu قد يلزم أن يسمح المشرف بخوادم MCP المخصّصة أولاً.",
    claude: "خطة Claude تسمح بالموصّلات المخصّصة. في Team أو Enterprise يضيف مالك مؤسستك في Claude الموصّل مرة واحدة من Organization settings ← Connectors، ثم يضغط الأعضاء Connect فقط.",
  },
  steps: {
    chatgpt: {
      signin: [
        "افتح chatgpt.com/plugins، واختر زر +، ثم «Add custom MCP server».",
        "في حقل Name اكتب Markyos، وفي Description (اختياري) اكتب «استراتيجية علامتنا وصوتها وهويتها».",
        "في قسم Connection الصق العنوان أعلاه في Server URL.",
        "في Authentication اختر OAuth، واترك حقلي client ID وsecret فارغين، فـChatGPT يسجّل نفسه لدى ماركيوس.",
        "اقرأ التحذير، واختر «I understand and want to continue»، ثم «Create as a plugin».",
        "ثبّت الإضافة. حين يطلب ChatGPT تسجيل الدخول يُفتح ماركيوس: سجّل الدخول، واختر هذه العلامة، ثم اضغط «اسمح».",
      ],
      link: [
        "افتح chatgpt.com/plugins، واختر زر +، ثم «Add custom MCP server».",
        "في حقل Name اكتب Markyos، وفي Description (اختياري) اكتب «استراتيجية علامتنا وصوتها وهويتها».",
        "في قسم Connection الصق الرابط الذي نسخته للتو في Server URL.",
        "في Authentication اختر No authentication. الرابط نفسه هو المفتاح، فاحفظه سرّاً.",
        "اقرأ التحذير، واختر «I understand and want to continue»، ثم «Create as a plugin»، وثبّتها.",
      ],
    },
    claude: {
      signin: [
        "في Claude افتح Customize (أو Settings) ← Connectors، واختر Add، ثم «Add custom connector».",
        "في حقل Name اكتب Markyos، والصق العنوان أعلاه في Remote MCP server URL.",
        "في Authentication أبقِ ما يكتشفه Claude (OAuth أو «Sign in»)، واترك Advanced settings فارغة، ومنها client ID وsecret.",
        "اضغط Add ثم Connect. يُفتح ماركيوس: سجّل الدخول، واختر هذه العلامة، ثم اضغط «اسمح».",
      ],
      link: [
        "في Claude افتح Customize (أو Settings) ← Connectors، واختر Add، ثم «Add custom connector».",
        "في حقل Name اكتب Markyos، والصق الرابط الذي نسخته للتو في Remote MCP server URL.",
        "في Authentication اختر No sign-in. الرابط نفسه هو المفتاح، فاحفظه سرّاً.",
        "اضغط Add. إن ظهر Connect فاضغطه، ولن يُطلب تسجيل دخول إلى ماركيوس.",
      ],
    },
  },
  checkTitle: "تأكّد من نجاح الاتصال",
  check: {
    chatgpt: {
      signin: "في محادثة جديدة اكتب @ واختر Markyos، ثم اطلب «اقرأ نظرة العلامة العامة من ماركيوس». يظهر ChatGPT هنا في تطبيقات الذكاء الاصطناعي المتصلة. أي تغيير يقترحه يطلب تأكيدك في ChatGPT ثم ينتظر في المسودات.",
      link: "في محادثة جديدة اكتب @ واختر Markyos، ثم اطلب «اقرأ نظرة العلامة العامة من ماركيوس». يتحدّث «آخر قراءة» لهذا الرابط هنا.",
    },
    claude: {
      signin: "في محادثة جديدة فعّل Markyos من قائمة الأدوات، ثم اطلب «اقرأ نظرة العلامة العامة من ماركيوس». يظهر Claude هنا في تطبيقات الذكاء الاصطناعي المتصلة. أي تغيير يقترحه ينتظر في المسودات.",
      link: "في محادثة جديدة فعّل Markyos من قائمة الأدوات، ثم اطلب «اقرأ نظرة العلامة العامة من ماركيوس». يتحدّث «آخر قراءة» لهذا الرابط هنا.",
    },
  },
};

export const connectSteps = (isAr: boolean) => (isAr ? ar : en);
