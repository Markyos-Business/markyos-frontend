import { describe, expect, it } from "vitest";
import { notificationHref, notificationText } from "./copy";
import type { NotificationItem } from "./types";
const item:NotificationItem={id:"one",kind:"discovery.submitted",data:{form:"Brand discovery",client:"Nour"},targetUrl:"/brands",createdAt:"2026-11-16T00:00:00Z",readAt:null};
describe("notification content",()=>{
  it("keeps user-provided names as data while translating event labels",()=>{
    expect(notificationText(item,false)).toEqual({title:"New questionnaire answers are ready",body:"Nour",about:"Brand discovery",open:"Review answers",tone:"success"});
    expect(notificationText(item,true).title).toBe("إجابات جديدة للاستبيان جاهزة");
  });
  it("says a nameless client in the reader's language",()=>{
    expect(notificationText({...item,data:{form:"Brief",client:"client"}},true)).toMatchObject({about:"Brief",body:"العميل"});
  });
  it("handles unknown event kinds without losing the inbox",()=>{
    expect(notificationText({...item,kind:"future.event",data:{}},false).title).toBe("Account update");
  });
  it.each(["https://evil.test","//evil.test","/\\evil.test","javascript:alert(1)","/brands\n"])("rejects unsafe destination %s",value=>expect(notificationHref(value)).toBe("/brands"));
  it("preserves internal destinations and their query parameters",()=>expect(notificationHref("/account?tab=profile")).toBe("/account?tab=profile"));
  it("names the brand, the role and who added you, in both languages",()=>{
    const added={...item,kind:"brand.added",data:{brand:"Sahara Tea",role:"editor",actor:"Nour Haddad"},targetUrl:"/w/sahara-tea"};
    expect(notificationText(added,false)).toMatchObject({title:"You were added to Sahara Tea",body:"Editor · Added by Nour Haddad"});
    expect(notificationText(added,true)).toMatchObject({title:"أُضفت إلى \u2068Sahara Tea\u2069",body:"محرّر · أضافك \u2068Nour Haddad\u2069"});
    expect(notificationText({...added,data:{role:"viewer"}},false)).toMatchObject({title:"You were added to a brand",body:"Viewer"});
  });
});
