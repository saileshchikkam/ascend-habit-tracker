import {
  collection,
  doc,
  getDoc,
  getDocs,
  runTransaction,
} from 'firebase/firestore'
import { db } from './firebase'
import type { AppState, Habit, JournalEntry, Achievement, InAppNotification, Todo } from '../types'
import { createInitialState } from './defaults'
import { recomputeAllHabits } from './rehydrate'
import { applyDailyRollover } from './habits'

export async function fetchStateFromFirestore(userId: string): Promise<{state: AppState; revision:number}> {
  const base = createInitialState()
  try {
    const userRef = doc(db, 'users', userId)
    const userSnap = await getDoc(userRef)

    let state = { ...base }

    if (userSnap.exists()) {
      const userData = userSnap.data()
      if (userData.ascendV4 && Number.isInteger(userData.ascendRevision)) {
        const snapshot = userData.ascendV4 as AppState
        return {state:applyDailyRollover({...base,...snapshot,habits:recomputeAllHabits(snapshot.habits),notificationSettings:{...base.notificationSettings,...snapshot.notificationSettings}}),revision:userData.ascendRevision}
      }
      const {ascendV4: _snapshot, ascendRevision: _revision, ...legacy} = userData
      state = {
        ...state,
        ...legacy,
        notificationSettings: {
          ...base.notificationSettings,
          ...userData.notificationSettings,
        },
      }
    }

    // Fetch habits
    const habitsSnap = await getDocs(collection(db, 'users', userId, 'habits'))
    const habits = habitsSnap.docs.map(d => d.data() as Habit)
    state.habits = recomputeAllHabits(habits)

    // Fetch journal
    const journalSnap = await getDocs(collection(db, 'users', userId, 'journal'))
    state.journal = journalSnap.docs.map(d => d.data() as JournalEntry)

    // Fetch achievements
    const achievementsSnap = await getDocs(collection(db, 'users', userId, 'achievements'))
    const fetchedAchievements = achievementsSnap.docs.map(d => d.data() as Achievement)
    if (fetchedAchievements.length) {
      state.achievements = fetchedAchievements
    }

    // Fetch notifications
    const notificationsSnap = await getDocs(collection(db, 'users', userId, 'notifications'))
    state.notifications = notificationsSnap.docs.map(d => d.data() as InAppNotification)

    // Fetch todos
    const todosSnap = await getDocs(collection(db, 'users', userId, 'todos'))
    const todos: Record<string, Todo[]> = {}
    todosSnap.docs.forEach(d => {
      todos[d.id] = d.data().items as Todo[]
    })
    state.todos = todos

    return {state:applyDailyRollover(state),revision:0}
  } catch (error) {
    console.error('Error fetching state from Firestore:', error)
    throw error
  }
}

// An authoritative, versioned snapshot avoids resurrecting deleted legacy subcollection records.
// Legacy documents remain untouched for rollback/export. Refuse conflicting or oversized writes.
export async function syncStateToFirestore(userId: string, state: AppState, expectedRevision: number): Promise<number> {
  const serial = JSON.stringify(state)
  if (new TextEncoder().encode(serial).length > 700000) throw Error('Cloud snapshot exceeds size limit. Export your data.')
  const snapshot = JSON.parse(serial)
  const ref = doc(db,'users',userId)
  return runTransaction(db,async tx=>{
    const current = await tx.get(ref)
    const rev = current.data()?.ascendRevision ?? 0
    if (rev !== expectedRevision) throw Error('Cloud data changed in another session. Export this device backup before reloading.')
    const next = rev + 1
    tx.set(ref,{ascendV4:snapshot,ascendRevision:next},{mergeFields:['ascendV4','ascendRevision']})
    return next
  })
}
