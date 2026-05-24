import {
  collection,
  doc,
  getDoc,
  getDocs,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'
import type { AppState, Habit, JournalEntry, Achievement, InAppNotification, Todo } from '../types'
import { createInitialState } from './defaults'
import { recomputeAllHabits } from './rehydrate'
import { applyDailyRollover } from './habits'

export async function fetchStateFromFirestore(userId: string): Promise<AppState> {
  const base = createInitialState()
  try {
    const userRef = doc(db, 'users', userId)
    const userSnap = await getDoc(userRef)

    let state = { ...base }

    if (userSnap.exists()) {
      const userData = userSnap.data()
      state = {
        ...state,
        ...userData,
        notificationSettings: {
          ...base.notificationSettings,
          ...userData.notificationSettings,
        },
      }
    }

    // Fetch habits
    const habitsSnap = await getDocs(collection(db, 'users', userId, 'habits'))
    const habits = habitsSnap.docs.map(d => d.data() as Habit)
    if (habits.length) {
      state.habits = recomputeAllHabits(habits)
    }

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

    return applyDailyRollover(state)
  } catch (error) {
    console.error('Error fetching state from Firestore:', error)
    return base
  }
}

export async function syncStateToFirestore(userId: string, state: AppState) {
  try {
    const batch = writeBatch(db)

    // 1. Sync user-level data
    const userRef = doc(db, 'users', userId)
    const { habits, journal, achievements, notifications, todos, ...userData } = state
    batch.set(userRef, userData, { merge: true })

    // 2. Sync habits
    for (const habit of habits) {
      const habitRef = doc(db, 'users', userId, 'habits', habit.id)
      batch.set(habitRef, habit)
    }

    // 3. Sync journal
    for (const entry of journal) {
      const entryRef = doc(db, 'users', userId, 'journal', entry.id)
      batch.set(entryRef, entry)
    }

    // 4. Sync achievements
    for (const achievement of achievements) {
      const achievementRef = doc(db, 'users', userId, 'achievements', achievement.id)
      batch.set(achievementRef, achievement)
    }

    // 5. Sync notifications (limit to most recent 50 to avoid massive batches)
    const recentNotifications = notifications.slice(0, 50)
    for (const notification of recentNotifications) {
      const notificationRef = doc(db, 'users', userId, 'notifications', notification.id)
      batch.set(notificationRef, notification)
    }

    // 6. Sync todos
    for (const [date, items] of Object.entries(todos)) {
      const todoRef = doc(db, 'users', userId, 'todos', date)
      batch.set(todoRef, { items })
    }

    await batch.commit()
  } catch (error) {
    console.error('Error syncing state to Firestore:', error)
  }
}

