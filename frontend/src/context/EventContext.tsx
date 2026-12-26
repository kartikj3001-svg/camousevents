import React, { createContext, useContext, useState, useCallback } from 'react';
import { Event, Registration } from '../types';
import { sampleEvents } from '../data/events';
import { sampleRegistrations, favouriteEventIds } from '../data/users';

interface EventContextValue {
  events: Event[];
  registrations: Registration[];
  favourites: string[];
  registerForEvent: (eventId: string, userId: string) => { success: boolean; error?: string };
  cancelRegistration: (registrationId: string) => void;
  toggleFavourite: (eventId: string) => void;
  isRegistered: (eventId: string) => boolean;
  isFavourite: (eventId: string) => boolean;
  getRegistrationForEvent: (eventId: string) => Registration | undefined;
}

const EventContext = createContext<EventContextValue | null>(null);

export function EventProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<Event[]>(sampleEvents);
  const [registrations, setRegistrations] = useState<Registration[]>(sampleRegistrations);
  const [favourites, setFavourites] = useState<string[]>(favouriteEventIds);

  const isRegistered = useCallback(
    (eventId: string) => registrations.some((r) => r.eventId === eventId && r.status !== 'cancelled'),
    [registrations]
  );

  const isFavourite = useCallback((eventId: string) => favourites.includes(eventId), [favourites]);

  const getRegistrationForEvent = useCallback(
    (eventId: string) => registrations.find((r) => r.eventId === eventId && r.status !== 'cancelled'),
    [registrations]
  );

  const registerForEvent = useCallback(
    (eventId: string, userId: string) => {
      const event = events.find((e) => e.id === eventId);
      if (!event) return { success: false, error: 'Event not found.' };
      if (event.registeredCount >= event.capacity)
        return { success: false, error: 'This event is fully booked.' };
      if (isRegistered(eventId))
        return { success: false, error: 'You are already registered for this event.' };

      const newReg: Registration = {
        id: `r-${Date.now()}`,
        eventId,
        userId,
        registeredAt: new Date().toISOString(),
        status: 'confirmed',
        ticketCode: `CE-${eventId.padStart(4, '0')}-${String(event.registeredCount + 1).padStart(5, '0')}`,
        attended: false,
      };
      setRegistrations((prev) => [...prev, newReg]);
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, registeredCount: e.registeredCount + 1 } : e))
      );
      return { success: true };
    },
    [events, isRegistered]
  );

  const cancelRegistration = useCallback((registrationId: string) => {
    setRegistrations((prev) =>
      prev.map((r) => (r.id === registrationId ? { ...r, status: 'cancelled' } : r))
    );
    const reg = registrations.find((r) => r.id === registrationId);
    if (reg) {
      setEvents((prev) =>
        prev.map((e) =>
          e.id === reg.eventId ? { ...e, registeredCount: Math.max(0, e.registeredCount - 1) } : e
        )
      );
    }
  }, [registrations]);

  const toggleFavourite = useCallback((eventId: string) => {
    setFavourites((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  }, []);

  return (
    <EventContext.Provider
      value={{
        events,
        registrations,
        favourites,
        registerForEvent,
        cancelRegistration,
        toggleFavourite,
        isRegistered,
        isFavourite,
        getRegistrationForEvent,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}

export function useEvents() {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error('useEvents must be used within EventProvider');
  return ctx;
}
