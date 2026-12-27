export const ticketCategories = ['Regular', 'VIP', 'VVIP'] as const;
export type TicketCategory = typeof ticketCategories[number];
export const ticketStaffRoles = ['SUPER_ADMIN','PALACE_ADMIN','UNION_OFFICER','CONTENT_EDITOR'] as const;
export type TicketEventSnapshot = {
  eventId:string; title:string; category:TicketCategory; date:string; venue:string;
};
export type EventTicket = TicketEventSnapshot & {
  id:string; code:string; paymentRef:string; listingId:string; buyerId:string;
  buyerName:string; sequence:number; issuedAt:string; state:'valid'|'checked_in'|'void';
  checkedInAt?:string; checkedInBy?:string; voidAt?:string;
};
export function ticketCategory(value:unknown):TicketCategory {
  return ticketCategories.includes(value as TicketCategory) ? value as TicketCategory : 'Regular';
}
export const lagosDate = (now=Date.now()) => new Date(now+3600000).toISOString().slice(0,10);
export function isTicketSaleOpen(fields:Record<string,unknown>, today=lagosDate()){
  return (!fields.date||String(fields.date)>=today)&&(!fields.endDate||String(fields.endDate)>=today);
}
