"use client";
import { ActionsDropdown, AppDate, Badge, Button, Icon, Skeleton, TabPanel, Tabs, useTabIds } from "@/components/ui";
import { notificationText } from "../copy";
import type { NotificationItem } from "../types";
import type { useNotifications } from "../hooks/use-notifications";
export function InboxContent({n,isAr,unread,setUnread,onOpenItem,markAllInHeader=false}:{markAllInHeader?:boolean;n:ReturnType<typeof useNotifications>;isAr:boolean;unread:boolean;setUnread:(value:boolean)=>void;onOpenItem:(item:NotificationItem)=>Promise<void>}){
  const t=(en:string,ar:string)=>isAr?ar:en;
  const tabIds=useTabIds();
  return <>
      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        <Tabs {...tabIds} variant="pill" label={t("Notification view","عرض الإشعارات")} active={unread?"unread":"all"} onChange={key=>{if(!n.busy)setUnread(key==="unread");}}
          tabs={[{key:"all",label:t("All","الكل")},{key:"unread",label:n.count===null?t("Unread","غير مقروءة"):`${t("Unread","غير مقروءة")} (${n.count})`}]}/>
        {/* No Refresh: the list updates itself when new notifications arrive. */}
        {!markAllInHeader&&<MarkAllRead n={n} isAr={isAr} size="sm"/>}
      </div>
      <TabPanel id={tabIds.panelId} tabsId={tabIds.id} active={unread?"unread":"all"} className="flex flex-col gap-space-6">
      {(n.error||n.actionError)&&<div role="alert" className="flex flex-wrap items-center justify-between gap-ctl-row rounded-lg bg-danger-soft p-space-4 text-caption text-danger"><span>{n.actionError?t("Could not save your change. Try again.","تعذر حفظ التغيير. حاول مرة أخرى."):t("Could not load notifications. Try again.","تعذر تحميل الإشعارات. حاول مرة أخرى.")}</span>{n.error&&<Button size="sm" variant="secondary" disabled={n.loading||n.busy} onClick={()=>void n.reload()}>{t("Retry","إعادة المحاولة")}</Button>}</div>}
      {n.loading&&!n.items?<div aria-busy="true" className="flex flex-col gap-space-4">{[0,1,2].map(i=><Skeleton key={i} className="h-20 w-full rounded-lg"/>)}</div>:n.items?.length===0?<div role="status" className="py-space-10 text-center"><Icon name="bell" size={22} className="mb-space-3 text-text-muted"/><h3 className="text-body font-semibold">{unread?t("You're all caught up","لا توجد إشعارات غير مقروءة"):t("No notifications yet","لا توجد إشعارات بعد")}</h3><p className="mt-space-2 text-caption text-text-muted">{t("New account and form updates will appear here.","ستظهر تحديثات الحساب والنماذج الجديدة هنا.")}</p></div>:<ul className="divide-y divide-hairline overflow-hidden rounded-card border border-hairline">{n.items?.map(item=>{
        const copy=notificationText(item,isAr);return <li key={item.id} className={`flex min-w-0 items-start gap-space-6 p-space-8 ${item.readAt?"":"bg-canvas/50"}`}>
          {item.readAt?<span aria-hidden className="size-2.5 shrink-0"/>:<span role="img" aria-label={t("Unread","غير مقروء")} className="mt-space-3 size-2.5 shrink-0 rounded-full bg-accent"/>}
          <div className="flex min-w-0 flex-1 flex-col gap-space-1">
            <div className="flex flex-wrap items-center gap-space-2">
              <button /* button-audit-ignore: the notification's title in its list row, opens it */ type="button" disabled={n.busy||n.loading} onClick={()=>void onOpenItem(item)} className={`mk-btn text-start text-body ${item.readAt?"font-normal text-text-muted":"font-semibold text-text"}`}><span className="break-words">{copy.title}</span></button>
              {copy.about&&<Badge tone={copy.tone}><bdi>{copy.about}</bdi></Badge>}
            </div>
            {copy.body&&<p dir="auto" className="break-words text-caption text-text-muted">{copy.body}</p>}
            <AppDate value={item.createdAt} format="relative" locale={isAr?"ar-u-nu-latn":"en-GB"} className="text-caption font-semibold text-text-faint"/>
          </div>
          <div className="flex shrink-0 items-center gap-ctl-row">
            {copy.open&&<Button size="sm" variant="secondary" className="max-sm:hidden" disabled={n.busy||n.loading} onClick={()=>void onOpenItem(item)}>{copy.open}</Button>}
            <ActionsDropdown iconOnly size="sm" label={t(`${copy.title} actions`,`إجراءات ${copy.title}`)} items={[{label:item.readAt?t("Mark as unread","تحديد كغير مقروء"):t("Mark as read","تحديد كمقروء"),icon:item.readAt?"envelope":"check",disabled:n.busy||n.loading,onSelect:()=>void n.mark(item)}]}/>
          </div>
        </li>;
      })}</ul>}
      {n.more&&<Button variant="secondary" disabled={n.loading||n.busy} onClick={()=>void n.loadMore()}>{n.loading?t("Loading…","جارٍ التحميل…"):t("Load more","تحميل المزيد")}</Button>}
      </TabPanel>
  </>;
}
/** "Mark all as read": in the page's title row, or beside the pills in the bell's sheet. */
export function MarkAllRead({n,isAr,size="md"}:{n:ReturnType<typeof useNotifications>;isAr:boolean;size?:"sm"|"md"}){
  return <Button size={size} variant="secondary" onClick={()=>void n.markAll()} disabled={n.loading||n.busy||!n.count}>{isAr?"تحديد الكل كمقروء":"Mark all as read"}</Button>;
}
