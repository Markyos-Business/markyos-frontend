import { PEOPLE_COPY } from "@/features/people";
import type { NotificationItem } from "./types";
export function notificationText(item:NotificationItem,isAr:boolean){
  const t=(en:string,ar:string)=>isAr?ar:en;
  const titles:Record<string,string>={
    welcome:t("Welcome to Markyos","مرحبًا بك في ماركيوس"),
    "account.invited":t("Your account is ready to set up","حسابك جاهز للإعداد"),
    "account.invite_resent":t("Your invitation was resent","أُعيد إرسال دعوتك"),
    "account.role_changed":t("Your role was updated","تم تحديث دورك"),
    "account.type_changed":t("Your account type was updated","تم تحديث نوع حسابك"),
    "account.deactivated":t("Your account access was disabled","تم تعطيل الوصول إلى حسابك"),
    "account.reactivated":t("Your account access was restored","تمت استعادة الوصول إلى حسابك"),
    "account.signed_out":t("Your sessions were signed out","تم تسجيل الخروج من جلساتك"),
    "account.session_ended":t("One of your sessions was ended","تم إنهاء إحدى جلساتك"),
    "discovery.first_answer":t("A client started answering","بدأ عميل بالإجابة"),
    "discovery.section_completed":t("A questionnaire section was completed","اكتمل قسم من الاستبيان"),
    "discovery.submitted":t("New questionnaire answers are ready","إجابات جديدة للاستبيان جاهزة"),
    help_published:t("Your Help article is live","مقالتك في مركز المساعدة منشورة الآن"),
    help_sent_back:t("Changes requested on your Help article","طُلبت تعديلات على مقالتك في مركز المساعدة"),
  };
  if(item.kind==="brand.added")return {...addedToBrand(item,isAr),open:t("Open brand","فتح العلامة"),about:"",tone:"neutral" as const};
  const discovery=item.kind.startsWith("discovery.");
  return {
    /** The row's pill: the questionnaire it's about. */
    about:discovery&&typeof item.data.form==="string"?item.data.form:"",tone:item.kind==="discovery.submitted"?"success" as const:"neutral" as const,
    /** The row's button; nothing for news with nowhere to go. */
    open:item.kind==="discovery.submitted"?t("Review answers","مراجعة الإجابات"):discovery?t("Open questionnaire","فتح الاستبيان"):item.kind.startsWith("help_")?t("Open article","فتح المقالة"):"",
    title:titles[item.kind]??t("Account update","تحديث الحساب"),
    body:item.kind==="welcome"?t("Your account and questionnaire updates appear here.","تظهر تحديثات حسابك واستبياناتك هنا."):item.kind.startsWith("discovery.")?clientName(item.data.client,isAr):item.kind.startsWith("help_")?[item.data.title,item.data.comment].filter(Boolean).join(" · "):item.data.actor?t(`Updated by ${item.data.actor}`,`تم التحديث بواسطة ${item.data.actor}`):""};
}
/** Treat API destinations as internal paths, including when older data exists. */
export function notificationHref(value:string){return /^\/(?![\\/])/.test(value)&&!/[\\\u0000-\u001f\u007f]/.test(value)?value:"/brands";}

/** The server writes a plain "client" when the recipient has no name; say it in the reader's language. */
function clientName(name:unknown,isAr:boolean){
  if(typeof name!=="string"||!name)return "";
  return name.toLowerCase()==="client"?(isAr?"العميل":"Client"):name;
}

/** Someone added you to a brand's team (ticket 18 Dec 2026): its name, your role, who added you. */
function addedToBrand(item:NotificationItem,isAr:boolean){
  const brand=typeof item.data.brand==="string"?item.data.brand:"";
  const roles:Record<string,string>=PEOPLE_COPY[isAr?"ar":"en"].roles;
  const role=typeof item.data.role==="string"?roles[item.data.role]??"":"";
  const actor=typeof item.data.actor==="string"?item.data.actor:"";
  const title=isAr?(brand?`أُضفت إلى \u2068${brand}\u2069`:"أُضفت إلى علامة"):(brand?`You were added to ${brand}`:"You were added to a brand");
  const by=actor?(isAr?`أضافك \u2068${actor}\u2069`:`Added by ${actor}`):"";
  return {title,body:[role,by].filter(Boolean).join(" · ")};
}
