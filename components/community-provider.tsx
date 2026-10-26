'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  NewsItemExt,
  EventItemExt,
  ChiefExt,
  BroadcastLog,
  RsvpStatus,
  initialNewsItems,
  initialEventItems,
  initialChiefs,
} from '@/lib/community-store';
import { ContentStatus } from '@/lib/data';

interface CommunityContextType {
  newsItems: NewsItemExt[];
  eventItems: EventItemExt[];
  chiefs: ChiefExt[];
  broadcastLogs: BroadcastLog[];

  publishedNews: NewsItemExt[];
  urgentNotices: NewsItemExt[];
  publishedEvents: EventItemExt[];
  publishedChiefs: ChiefExt[];

  draftItems: {
    news: NewsItemExt[];
    events: EventItemExt[];
    chiefs: ChiefExt[];
  };
  reviewItems: {
    news: NewsItemExt[];
    events: EventItemExt[];
    chiefs: ChiefExt[];
  };

  rsvpToEvent: (eventId: string, status: RsvpStatus, userId: string, userName: string) => void;
  addNewsPost: (data: Partial<NewsItemExt> & { title: NewsItemExt['title']; category: NewsItemExt['category'] }) => NewsItemExt;
  addEventItem: (data: Partial<EventItemExt> & { title: EventItemExt['title']; date: string; categoryKey: EventItemExt['categoryKey'] }) => EventItemExt;
  addChiefItem: (data: Partial<ChiefExt> & { name: ChiefExt['name']; title: ChiefExt['title']; order: number }) => ChiefExt;
  updateContentStatus: (type: 'news' | 'event' | 'chief', id: string, newStatus: ContentStatus) => void;
  deleteContentItem: (type: 'news' | 'event' | 'chief', id: string) => void;
  dispatchEmergencyBroadcast: (noticeId: string, sms: boolean, email: boolean, senderName: string) => BroadcastLog;
}

const CommunityContext = createContext<CommunityContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_COMMUNITY = 'igbe_laara_ikorodu_community_state_v1';

export function CommunityProvider({ children }: { children: React.ReactNode }) {
  const [newsItems, setNewsItems] = useState<NewsItemExt[]>(initialNewsItems);
  const [eventItems, setEventItems] = useState<EventItemExt[]>(initialEventItems);
  const [chiefs, setChiefs] = useState<ChiefExt[]>(initialChiefs);
  const [broadcastLogs, setBroadcastLogs] = useState<BroadcastLog[]>([]);

  // Load state from localStorage if available
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY_COMMUNITY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.newsItems) setNewsItems(parsed.newsItems);
        if (parsed.eventItems) setEventItems(parsed.eventItems);
        if (parsed.chiefs) setChiefs(parsed.chiefs);
        if (parsed.broadcastLogs) setBroadcastLogs(parsed.broadcastLogs);
      }
    } catch (e) {
      console.error('Failed to load community state from storage:', e);
    }
  }, []);

  // Save state to localStorage on changes
  const saveState = useCallback(
    (
      newNews: NewsItemExt[],
      newEvents: EventItemExt[],
      newChiefs: ChiefExt[],
      newLogs: BroadcastLog[]
    ) => {
      try {
        localStorage.setItem(
          LOCAL_STORAGE_KEY_COMMUNITY,
          JSON.stringify({
            newsItems: newNews,
            eventItems: newEvents,
            chiefs: newChiefs,
            broadcastLogs: newLogs,
          })
        );
      } catch (e) {
        console.error('Failed to save community state to storage:', e);
      }
    },
    []
  );

  // Derived filtered views
  const publishedNews = useMemo(() => {
    return newsItems.filter((n) => n.status === 'published' && !n.urgent);
  }, [newsItems]);

  const urgentNotices = useMemo(() => {
    return newsItems.filter((n) => n.status === 'published' && n.urgent);
  }, [newsItems]);

  const publishedEvents = useMemo(() => {
    return eventItems
      .filter((e) => e.status === 'published')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [eventItems]);

  const publishedChiefs = useMemo(() => {
    return chiefs
      .filter((c) => c.status === 'published')
      .sort((a, b) => a.order - b.order);
  }, [chiefs]);

  const draftItems = useMemo(() => {
    return {
      news: newsItems.filter((n) => n.status === 'draft'),
      events: eventItems.filter((e) => e.status === 'draft'),
      chiefs: chiefs.filter((c) => c.status === 'draft'),
    };
  }, [newsItems, eventItems, chiefs]);

  const reviewItems = useMemo(() => {
    return {
      news: newsItems.filter((n) => n.status === 'review'),
      events: eventItems.filter((e) => e.status === 'review'),
      chiefs: chiefs.filter((c) => c.status === 'review'),
    };
  }, [newsItems, eventItems, chiefs]);

  // Actions
  const rsvpToEvent = useCallback(
    (eventId: string, status: RsvpStatus, userId: string, userName: string) => {
      setEventItems((prev) => {
        const updated = prev.map((ev) => {
          if (ev.id !== eventId) return ev;

          const currentRsvps = { ...(ev.rsvps || {}) };
          const previousRsvp = currentRsvps[userId];
          let attendingDelta = 0;

          if (previousRsvp?.status === 'attending' && status !== 'attending') {
            attendingDelta = -1;
          } else if (previousRsvp?.status !== 'attending' && status === 'attending') {
            attendingDelta = 1;
          }

          currentRsvps[userId] = {
            userId,
            userName,
            status,
            rsvpAt: new Date().toISOString(),
          };

          return {
            ...ev,
            attending: Math.max(0, ev.attending + attendingDelta),
            rsvps: currentRsvps,
          };
        });

        saveState(newsItems, updated, chiefs, broadcastLogs);
        return updated;
      });
    },
    [newsItems, chiefs, broadcastLogs, saveState]
  );

  const dispatchEmergencyBroadcast = useCallback(
    (noticeId: string, sms: boolean, email: boolean, senderName: string): BroadcastLog => {
      const targetNotice = newsItems.find((n) => n.id === noticeId);
      const noticeTitle = targetNotice?.title.en || 'Emergency Alert';

      const log: BroadcastLog = {
        id: `bc_${Date.now()}`,
        noticeId,
        title: noticeTitle,
        smsSent: sms,
        emailSent: email,
        smsCount: sms ? 1500 : 0,
        emailCount: email ? 3400 : 0,
        sentAt: new Date().toISOString(),
        sentBy: senderName,
      };

      setBroadcastLogs((prevLogs) => {
        const newLogs = [log, ...prevLogs];
        setNewsItems((prevNews) => {
          const updatedNews = prevNews.map((n) => {
            if (n.id !== noticeId) return n;
            return {
              ...n,
              broadcastSms: sms || n.broadcastSms,
              broadcastEmail: email || n.broadcastEmail,
              broadcastLogs: [log, ...(n.broadcastLogs || [])],
            };
          });
          saveState(updatedNews, eventItems, chiefs, newLogs);
          return updatedNews;
        });
        return newLogs;
      });

      return log;
    },
    [newsItems, eventItems, chiefs, saveState]
  );

  const addNewsPost = useCallback(
    (data: Partial<NewsItemExt> & { title: NewsItemExt['title']; category: NewsItemExt['category'] }) => {
      const newItem: NewsItemExt = {
        id: data.id || `n_${Date.now()}`,
        category: data.category,
        title: data.title,
        excerpt: data.excerpt || data.title,
        body: data.body || data.excerpt || data.title,
        author: data.author || 'Palace Media Desk',
        date: data.date || new Date().toISOString().split('T')[0],
        image:
          data.image ||
          'https://images.pexels.com/photos/31890403/pexels-photo-31890403.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        urgent: data.urgent || false,
        status: data.status || 'draft',
        createdBy: data.createdBy,
        broadcastSms: data.broadcastSms,
        broadcastEmail: data.broadcastEmail,
      };

      setNewsItems((prev) => {
        const updated = [newItem, ...prev];
        saveState(updated, eventItems, chiefs, broadcastLogs);
        return updated;
      });

      if (newItem.urgent && newItem.status === 'published' && (newItem.broadcastSms || newItem.broadcastEmail)) {
        dispatchEmergencyBroadcast(
          newItem.id,
          !!newItem.broadcastSms,
          !!newItem.broadcastEmail,
          newItem.author
        );
      }

      return newItem;
    },
    [eventItems, chiefs, broadcastLogs, saveState, dispatchEmergencyBroadcast]
  );

  const addEventItem = useCallback(
    (data: Partial<EventItemExt> & { title: EventItemExt['title']; date: string; categoryKey: EventItemExt['categoryKey'] }) => {
      const categoryLabels: Record<EventItemExt['categoryKey'], { en: string; yo: string }> = {
        festival: { en: 'Festival', yo: 'Àjọyọ̀' },
        meeting: { en: 'Meeting', yo: 'Ìpàdé' },
        funeral: { en: 'Funeral', yo: 'Ìsìnkú' },
        ceremony: { en: 'Ceremony', yo: 'Ayẹyẹ' },
        community: { en: 'Community Event', yo: 'Àlejò Àgbègbè' },
      };

      const newItem: EventItemExt = {
        id: data.id || `e_${Date.now()}`,
        title: data.title,
        description: data.description || data.title,
        date: data.date,
        time: data.time || { en: '10:00 AM WAT', yo: '10:00 AM WAT' },
        location: data.location || { en: "Ayangburen Palace, Aga", yo: 'Ilé Ayangburen, Aga' },
        categoryKey: data.categoryKey,
        category: categoryLabels[data.categoryKey] || { en: 'Event', yo: 'Àlejò' },
        image:
          data.image ||
          'https://images.pexels.com/photos/39638667/pexels-photo-39638667.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        attending: data.attending || 0,
        capacity: data.capacity || 500,
        free: data.free !== undefined ? data.free : true,
        rsvpEnabled: data.rsvpEnabled !== undefined ? data.rsvpEnabled : true,
        status: data.status || 'draft',
        createdBy: data.createdBy,
        rsvps: {},
      };

      setEventItems((prev) => {
        const updated = [newItem, ...prev];
        saveState(newsItems, updated, chiefs, broadcastLogs);
        return updated;
      });

      return newItem;
    },
    [newsItems, chiefs, broadcastLogs, saveState]
  );

  const addChiefItem = useCallback(
    (data: Partial<ChiefExt> & { name: ChiefExt['name']; title: ChiefExt['title']; order: number }) => {
      const newItem: ChiefExt = {
        id: data.id || `c_${Date.now()}`,
        name: data.name,
        title: data.title,
        quarter: data.quarter || { en: 'Aga', yo: 'Aga' },
        order: data.order,
        image:
          data.image ||
          'https://images.pexels.com/photos/31876668/pexels-photo-31876668.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
        bio: data.bio || data.title,
        responsibilities: data.responsibilities || data.title,
        status: data.status || 'draft',
        createdBy: data.createdBy,
      };

      setChiefs((prev) => {
        const updated = [...prev, newItem].sort((a, b) => a.order - b.order);
        saveState(newsItems, eventItems, updated, broadcastLogs);
        return updated;
      });

      return newItem;
    },
    [newsItems, eventItems, broadcastLogs, saveState]
  );

  const updateContentStatus = useCallback(
    (type: 'news' | 'event' | 'chief', id: string, newStatus: ContentStatus) => {
      if (type === 'news') {
        setNewsItems((prev) => {
          const updated = prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item));
          saveState(updated, eventItems, chiefs, broadcastLogs);
          return updated;
        });
      } else if (type === 'event') {
        setEventItems((prev) => {
          const updated = prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item));
          saveState(newsItems, updated, chiefs, broadcastLogs);
          return updated;
        });
      } else if (type === 'chief') {
        setChiefs((prev) => {
          const updated = prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item));
          saveState(newsItems, eventItems, updated, broadcastLogs);
          return updated;
        });
      }
    },
    [newsItems, eventItems, chiefs, broadcastLogs, saveState]
  );

  const deleteContentItem = useCallback(
    (type: 'news' | 'event' | 'chief', id: string) => {
      if (type === 'news') {
        setNewsItems((prev) => {
          const updated = prev.filter((item) => item.id !== id);
          saveState(updated, eventItems, chiefs, broadcastLogs);
          return updated;
        });
      } else if (type === 'event') {
        setEventItems((prev) => {
          const updated = prev.filter((item) => item.id !== id);
          saveState(newsItems, updated, chiefs, broadcastLogs);
          return updated;
        });
      } else if (type === 'chief') {
        setChiefs((prev) => {
          const updated = prev.filter((item) => item.id !== id);
          saveState(newsItems, eventItems, updated, broadcastLogs);
          return updated;
        });
      }
    },
    [newsItems, eventItems, chiefs, broadcastLogs, saveState]
  );

  return (
    <CommunityContext.Provider
      value={{
        newsItems,
        eventItems,
        chiefs,
        broadcastLogs,
        publishedNews,
        urgentNotices,
        publishedEvents,
        publishedChiefs,
        draftItems,
        reviewItems,
        rsvpToEvent,
        addNewsPost,
        addEventItem,
        addChiefItem,
        updateContentStatus,
        deleteContentItem,
        dispatchEmergencyBroadcast,
      }}
    >
      {children}
    </CommunityContext.Provider>
  );
}

export function useCommunity() {
  const context = useContext(CommunityContext);
  if (!context) {
    throw new Error('useCommunity must be used within a CommunityProvider');
  }
  return context;
}
