"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppFooter, EmptyState, PageHeader } from "@/components/ui";
import { AccountHeader } from "@/features/shell";
import { useApp, useSession } from "@/contexts/AppContext";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { API_ENABLED } from "@/lib/api/client";
import { notificationHref } from "../copy";
import { useNotifications } from "../hooks/use-notifications";
import { InboxContent, MarkAllRead } from "./inbox-content";
export function NotificationsView(){
  const session=useSession();const {hydrated}=useApp();const router=useRouter();const {isAr}=useInterfaceLang();
  useEffect(()=>{if(hydrated&&!session)router.replace("/login?next=%2Fnotifications");},[hydrated,session,router]);
  if(!hydrated||!session)return null;
  const title=isAr?"الإشعارات":"Notifications";const description=isAr?"تحديثات العملاء وإجابات الاستبيانات وحسابك وبرانداتك.":"Client updates, questionnaire answers, and news about your account and brands.";
  return <div className="flex min-h-screen flex-col bg-surface-0"><AccountHeader/><main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-space-8 px-space-6 py-space-10 sm:px-space-8">{API_ENABLED?<InboxPage key={session.accountId} isAr={isAr} title={title} description={description}/>:<><PageHeader title={title} description={description}/><EmptyState icon="bell" title={isAr?"الإشعارات غير متاحة في العرض التجريبي.":"Notifications aren't available in the demo."} description=""/></>}</main><AppFooter lang={isAr?"ar":"en"}/></div>;
}
function InboxPage({isAr,title,description}:{isAr:boolean;title:string;description:string}){const [unread,setUnread]=useState(false);const n=useNotifications(true,unread);const router=useRouter();return <><PageHeader title={title} description={description} actions={<MarkAllRead n={n} isAr={isAr}/>}/><InboxContent n={n} isAr={isAr} unread={unread} setUnread={setUnread} markAllInHeader onOpenItem={async item=>{if(await n.markOpened(item))router.push(notificationHref(item.targetUrl));}}/></>;}
