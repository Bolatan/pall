export const palaceTabs=['profile','lineage','history','quarters','announcements','ooni-news','ooni-gallery','gallery','audience'] as const;
export type PalaceTab=typeof palaceTabs[number];
export function palaceTab(value:unknown):PalaceTab {
 return typeof value==='string'&&palaceTabs.includes(value as PalaceTab)?value as PalaceTab:'profile';
}
