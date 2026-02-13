import { useAuth } from '@/context/AuthContext';
import { CAMARINES_SUR_CENTER, isInCamarinesSur } from '@/lib/camarinesSur';
import { rankMechanicsForDispatch } from '@/lib/jobAllocation';
import { findNearestMechanics } from '@/lib/locationMatching';
import { estimatePrice, PROBLEM_LABELS, type ProblemType } from '@/lib/pricing';
import type { AppNotification, CancelReason, Coordinates, Job, Mechanic, Message, PaymentMethod } from '@/types';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/** Build mechanics list from registered mechanics (Auth) + location/availability. */
function useMechanicsInScope(
  mechanicDetails: Record<string, { latitude: number; longitude: number; isAvailable: boolean }>
): Mechanic[] {
  const { registeredMechanics } = useAuth();

  return useMemo(() => {
    return registeredMechanics
      .map((usr) => {
        const d = mechanicDetails[usr.id];
        const lat = d?.latitude ?? CAMARINES_SUR_CENTER.latitude;
        const lng = d?.longitude ?? CAMARINES_SUR_CENTER.longitude;
        const isAvailable = d?.isAvailable ?? false;
        return {
          id: usr.id,
          name: usr.name,
          latitude: lat,
          longitude: lng,
          rating: 4.5,
          totalJobs: 0,
          isAvailable,
          responseTimeMinutes: 10,
          acceptanceRate: 1,
        };
      })
      .filter((m) => isInCamarinesSur({ latitude: m.latitude, longitude: m.longitude }));
  }, [registeredMechanics, mechanicDetails]);
}

interface AppState {
  userLocation: Coordinates | null;
  nearestMechanics: Array<Mechanic & { distanceKm: number }>;
  activeJob: Job | null;
  myJobs: Job[];
  allJobs: Job[];
  isWithinScope: boolean;
  notifications: AppNotification[];
  messages: Message[];
  /** Mechanic's self-set availability (for current user) */
  mechanicAvailable: boolean;
  /** Car owner's default payment method for requests */
  ownerDefaultPayment: PaymentMethod;
}

interface AppContextValue extends AppState {
  openRequests: Job[];
  mechanicsInScope: Mechanic[];
  setUserLocation: (loc: Coordinates | null) => void;
  refreshNearestMechanics: () => void;
  requestHelp: (problemType: ProblemType, paymentMethod: PaymentMethod, customerNotes?: string, isEmergency?: boolean) => Job | null;
  acceptJob: (jobId: string, mechanicId: string) => void;
  updateJobStatus: (jobId: string, status: Job['status'], etaMinutes?: number) => void;
  setJobEta: (jobId: string, etaMinutes: number) => void;
  setJobCancelReason: (jobId: string, reason: CancelReason) => void;
  rateJob: (jobId: string, rating: number) => void;
  clearActiveJob: () => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationsRead: () => void;
  sendMessage: (jobId: string, text: string) => void;
  unreadCount: number;
  setMechanicAvailable: (v: boolean) => void;
  setOwnerDefaultPayment: (method: PaymentMethod) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user: authUser } = useAuth();
  const [userLocation, setUserLocationState] = useState<Coordinates | null>(CAMARINES_SUR_CENTER);
  const [activeJob, setActiveJob] = useState<Job | null>(null);
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [mechanicAvailable, setMechanicAvailableState] = useState(true);
  const [ownerDefaultPayment, setOwnerDefaultPaymentState] = useState<PaymentMethod>('paymaya');
  const [mechanicDetails, setMechanicDetails] = useState<
    Record<string, { latitude: number; longitude: number; isAvailable: boolean }>
  >({});

  useEffect(() => {
    if (authUser?.role === 'mechanic' && authUser?.id) {
      const loc = userLocation ?? CAMARINES_SUR_CENTER;
      setMechanicDetails((prev) => ({
        ...prev,
        [authUser.id]: {
          latitude: loc.latitude,
          longitude: loc.longitude,
          isAvailable: mechanicAvailable,
        },
      }));
    }
  }, [authUser?.id, authUser?.role, userLocation?.latitude, userLocation?.longitude, mechanicAvailable]);

  const mechanicsInScope = useMechanicsInScope(mechanicDetails);

  const myJobs = useMemo(
    () => (authUser?.role === 'owner' ? allJobs.filter((j) => j.ownerId === authUser.id) : []),
    [allJobs, authUser?.id, authUser?.role]
  );
  const openRequests = useMemo(
    () => allJobs.filter((j) => j.status === 'requested'),
    [allJobs]
  );
  const unreadCount = useMemo(() => {
    if (!authUser?.id) return 0;
    return notifications.filter((n) => !n.read && (!n.targetUserId || n.targetUserId === authUser.id)).length;
  }, [notifications, authUser?.id]);

  const location = userLocation ?? CAMARINES_SUR_CENTER;
  const isWithinScope = isInCamarinesSur(location);

  const nearestMechanics = useMemo(() => {
    const available = mechanicsInScope.filter((m) => m.isAvailable);
    const withDistance = findNearestMechanics(location, available, 10);
    const forDispatch = withDistance.map((m) => ({
      id: m.id,
      distanceKm: m.distanceKm,
      rating: m.rating,
      responseTimeMinutes: m.responseTimeMinutes,
      isAvailable: m.isAvailable,
      acceptanceRate: m.acceptanceRate,
    }));
    const ranked = rankMechanicsForDispatch(forDispatch);
    const order = new Map(ranked.map((r, i) => [r.id, i]));
    return withDistance.sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
  }, [location.latitude, location.longitude, mechanicsInScope]);

  const setUserLocation = useCallback((loc: Coordinates | null) => {
    setUserLocationState(loc);
  }, []);

  const refreshNearestMechanics = useCallback(() => {
    // State is derived from userLocation; no-op, or trigger re-fetch in real app
  }, []);

  const addNotification = useCallback((n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => {
    const notification: AppNotification = {
      ...n,
      id: `n-${Date.now()}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [notification, ...prev].slice(0, 50));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const requestHelp = useCallback((problemType: ProblemType, paymentMethod: PaymentMethod, customerNotes?: string, isEmergency?: boolean): Job | null => {
    if (authUser?.role !== 'owner') return null;
    if (!isWithinScope) return null;
    const mechanic = nearestMechanics[0];
    if (!mechanic) return null;

    const estimatedPrice = estimatePrice({
      distanceKm: mechanic.distanceKm,
      problemType,
      isNight: false,
      isEmergency: isEmergency ?? false,
    });

    const job: Job = {
      id: `job-${Date.now()}`,
      ownerId: authUser.id,
      mechanicId: null,
      status: 'requested',
      problemType,
      location: location,
      estimatedPrice,
      createdAt: new Date().toISOString(),
      paymentMethod,
      customerNotes,
      isEmergency: isEmergency ?? false,
      mechanic: {
        id: mechanic.id,
        name: mechanic.name,
        latitude: mechanic.latitude,
        longitude: mechanic.longitude,
        rating: mechanic.rating,
        totalJobs: mechanic.totalJobs,
        isAvailable: mechanic.isAvailable,
        responseTimeMinutes: mechanic.responseTimeMinutes,
        acceptanceRate: mechanic.acceptanceRate,
      },
    };

    setAllJobs((prev) => [...prev, job]);
    setActiveJob(job);

      const problemLabel: string = PROBLEM_LABELS[problemType as ProblemType] ?? 'service';
      
      // Notify owner
      addNotification({
        title: isEmergency ? '🚨 Emergency request sent' : 'Request sent',
        body: `Your ${problemLabel} request was sent to nearby mechanics.`,
        jobId: job.id,
        targetUserId: authUser.id,
      });

      // Notify all available mechanics
      const availableMechanics = mechanicsInScope.filter((m) => m.isAvailable);
      availableMechanics.forEach((m) => {
        addNotification({
          title: isEmergency ? '🚨 Emergency request!' : 'New service request',
          body: `${problemLabel} request nearby. Tap to accept.`,
          jobId: job.id,
          targetUserId: m.id,
        });
      });

    return job;
  }, [authUser, isWithinScope, nearestMechanics, userLocation, mechanicsInScope, addNotification]);

  const acceptJob = useCallback(
    (jobId: string, mechanicId: string) => {
      const job = allJobs.find((j) => j.id === jobId && j.status === 'requested');
      if (!job) return;

      const mechanic = mechanicsInScope.find((m) => m.id === mechanicId);
      if (!mechanic) return;

      const updated: Job = {
        ...job,
        status: 'accepted',
        mechanicId,
        acceptedAt: new Date().toISOString(),
        mechanic: {
          id: mechanic.id,
          name: mechanic.name,
          latitude: mechanic.latitude,
          longitude: mechanic.longitude,
          rating: mechanic.rating,
          totalJobs: mechanic.totalJobs,
          isAvailable: mechanic.isAvailable,
          responseTimeMinutes: mechanic.responseTimeMinutes,
          acceptanceRate: mechanic.acceptanceRate,
        },
      };

      setAllJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
      if (activeJob?.id === jobId) setActiveJob(updated);

      const problemLabel: string = PROBLEM_LABELS[job.problemType as ProblemType] ?? 'service';
      
      // Notify owner
      addNotification({
        title: 'Mechanic accepted your request',
        body: `${mechanic.name} accepted your ${problemLabel} request.`,
        jobId,
        targetUserId: job.ownerId,
      });

      // Notify mechanic
      addNotification({
        title: 'Job accepted',
        body: `You accepted the ${problemLabel} request.`,
        jobId,
        targetUserId: mechanicId,
      });
    },
    [allJobs, addNotification, mechanicsInScope]
  );

  const updateJobStatus = useCallback(
    (jobId: string, status: Job['status'], etaMinutes?: number) => {
      const job = allJobs.find((j) => j.id === jobId);
      if (!job || !job.mechanicId) return;

      const updated: Job = {
        ...job,
        status,
        ...(status === 'en_route' && etaMinutes != null && { mechanicEtaMinutes: etaMinutes }),
        ...(status === 'completed' && { completedAt: new Date().toISOString() }),
      };

      setAllJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
      if (activeJob?.id === jobId) setActiveJob(updated);

      const statusMessages: Partial<Record<Job['status'], { owner: string; mechanic: string }>> = {
        en_route: {
          owner: `Mechanic is on the way${etaMinutes ? ` (ETA: ${etaMinutes} min)` : ''}`,
          mechanic: `You're en route to the job${etaMinutes ? ` (ETA: ${etaMinutes} min)` : ''}`,
        },
        arrived: {
          owner: 'Mechanic has arrived at your location',
          mechanic: 'You arrived at the job location',
        },
        in_progress: {
          owner: 'Mechanic is working on your vehicle',
          mechanic: 'You started working on the job',
        },
        completed: {
          owner: 'Service completed! Please rate the mechanic.',
          mechanic: 'Job completed successfully',
        },
      };

      const messages = statusMessages[status];
      const problemLabel: string = PROBLEM_LABELS[job.problemType as ProblemType] ?? 'service';
      
      if (messages?.owner) {
        addNotification({
          title: messages.owner,
          body: `${problemLabel} - ${messages.owner}`,
          jobId,
          targetUserId: job.ownerId,
        });
      }
      if (messages?.mechanic && job.mechanicId) {
        addNotification({
          title: messages.mechanic,
          body: `${problemLabel} - ${messages.mechanic}`,
          jobId,
          targetUserId: job.mechanicId,
        });
      }
    },
    [allJobs, activeJob, addNotification]
  );

  const setJobEta = useCallback((jobId: string, etaMinutes: number) => {
    updateJobStatus(jobId, 'en_route', etaMinutes);
  }, [updateJobStatus]);

  const setJobCancelReason = useCallback(
    (jobId: string, reason: CancelReason) => {
      const job = allJobs.find((j) => j.id === jobId);
      if (!job) return;

      const updated: Job = {
        ...job,
        status: 'cancelled',
        cancelReason: reason,
      };

      setAllJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
      if (activeJob?.id === jobId) setActiveJob(null);

      const problemLabel: string = PROBLEM_LABELS[job.problemType as ProblemType] ?? 'service';
      
      // Notify both parties
      addNotification({
        title: 'Job cancelled',
        body: `The ${problemLabel} request was cancelled.`,
        jobId,
        targetUserId: job.ownerId,
      });
      if (job.mechanicId) {
        addNotification({
          title: 'Job cancelled',
          body: `The ${problemLabel} job was cancelled.`,
          jobId,
          targetUserId: job.mechanicId,
        });
      }
    },
    [allJobs, activeJob, addNotification]
  );

  const rateJob = useCallback((jobId: string, rating: number) => {
    setAllJobs((prev: Job[]) =>
      prev.map((j) => (j.id === jobId ? { ...j, ownerRating: rating } : j))
    );
    if (activeJob?.id === jobId) {
      setActiveJob((prev: Job | null) => (prev ? { ...prev, ownerRating: rating } : null));
    }
  }, [activeJob]);

  const clearActiveJob = useCallback(() => {
    setActiveJob(null);
  }, []);

  const sendMessage = useCallback(
    (jobId: string, text: string) => {
      if (!authUser?.id) return;
      const job = allJobs.find((j) => j.id === jobId);
      if (!job) return;

      const receiverId = job.ownerId === authUser.id ? job.mechanicId : job.ownerId;
      if (!receiverId) return;

      const message: Message = {
        id: `msg-${Date.now()}`,
        jobId,
        senderId: authUser.id,
        receiverId,
        text,
        createdAt: new Date().toISOString(),
        read: false,
      };

      setMessages((prev) => [...prev, message]);

      // Notify receiver
      addNotification({
        title: 'New message',
        body: text.length > 50 ? text.substring(0, 50) + '...' : text,
        jobId,
        targetUserId: receiverId,
      });
    },
    [authUser?.id, allJobs, addNotification]
  );

  const setMechanicAvailable = useCallback((v: boolean) => {
    setMechanicAvailableState(v);
  }, []);

  const setOwnerDefaultPayment = useCallback((method: PaymentMethod) => {
    setOwnerDefaultPaymentState(method);
  }, []);

  const value: AppContextValue = useMemo(
    () => ({
      userLocation,
      nearestMechanics,
      activeJob,
      myJobs,
      allJobs,
      openRequests,
      mechanicsInScope,
      isWithinScope,
      notifications,
      messages,
      mechanicAvailable,
      ownerDefaultPayment,
      unreadCount,
      setUserLocation,
      refreshNearestMechanics,
      requestHelp,
      acceptJob,
      updateJobStatus,
      setJobEta,
      setJobCancelReason,
      rateJob,
      clearActiveJob,
      addNotification,
      markNotificationsRead,
      sendMessage,
      setMechanicAvailable,
      setOwnerDefaultPayment,
    }),
    [
      userLocation,
      nearestMechanics,
      activeJob,
      myJobs,
      allJobs,
      openRequests,
      mechanicsInScope,
      isWithinScope,
      notifications,
      messages,
      mechanicAvailable,
      ownerDefaultPayment,
      unreadCount,
      setUserLocation,
      refreshNearestMechanics,
      requestHelp,
      acceptJob,
      updateJobStatus,
      setJobEta,
      setJobCancelReason,
      rateJob,
      clearActiveJob,
      addNotification,
      markNotificationsRead,
      sendMessage,
      setMechanicAvailable,
      setOwnerDefaultPayment,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
