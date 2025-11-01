import React from "react";
import { client, databases, RealtimeResponse } from "@/lib/appwrite";
import { useAuth } from "@/lib/auth-context";
import { Habit, HabitCompletion } from "@/types/database.type";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { ID, Query } from "react-native-appwrite";
import { Swipeable } from "react-native-gesture-handler";
import { Button, Surface, Text } from "react-native-paper";

const DATABASE_ID = "68d155030007bcb27c98";
const HABITS_COLLECTION_ID = "68d1554b0029a061ceca";
const COMPLETIONS_COLLECTION_ID = "68d1583c003e3e4f7f4f";

export default function Index() {
  const { signOut, user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [completedHabits, setCompletedHabits] = useState<string[]>([]);

  const swipeableRefs = useRef<{ [key: string]: Swipeable | null }>({});

  useEffect(() => {
    if (!user) return;

    const habitsChannel = `databases.${DATABASE_ID}.collections.${HABITS_COLLECTION_ID}.documents`;
    const completionsChannel = `databases.${DATABASE_ID}.collections.${COMPLETIONS_COLLECTION_ID}.documents`;

    const habitsSubscription = client.subscribe(
      habitsChannel,
      (response: RealtimeResponse) => {
        const evs = response.events || [];
        const payload = (response.payload || {}) as any;

        // CREATE
        if (evs.includes("databases.*.collections.*.documents.*.create")) {
          if (payload.user_id === user.$id) {
            setHabits((prev) => {
              if (prev.some((h) => h.$id === payload.$id)) return prev;
              return [payload as Habit, ...prev];
            });
          }
        }
        // UPDATE
        else if (evs.includes("databases.*.collections.*.documents.*.update")) {
          setHabits((prev) =>
            prev.map((h) => (h.$id === payload.$id ? (payload as Habit) : h))
          );
        }
        // DELETE
        else if (evs.includes("databases.*.collections.*.documents.*.delete")) {
          setHabits((prev) => prev.filter((h) => h.$id !== payload.$id));
        }
      }
    );

    const completionsSubscription = client.subscribe(
      completionsChannel,
      (response: RealtimeResponse) => {
        const evs = response.events || [];
        const payload = (response.payload || {}) as any;

        const isToday = (iso?: string) => {
          if (!iso) return false;
          try {
            const d = new Date(iso);
            d.setHours(0, 0, 0, 0);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            return d.getTime() === today.getTime();
          } catch {
            return false;
          }
        };

        // NEW COMPLETION
        if (evs.includes("databases.*.collections.*.documents.*.create")) {
          if (payload.user_id === user.$id && isToday(payload.completed_at)) {
            setCompletedHabits((prev) =>
              prev.includes(payload.habit_id)
                ? prev
                : [...prev, payload.habit_id]
            );
          }
        }
        // UPDATED COMPLETION
        else if (evs.includes("databases.*.collections.*.documents.*.update")) {
          if (payload.user_id === user.$id) {
            if (isToday(payload.completed_at)) {
              setCompletedHabits((prev) =>
                prev.includes(payload.habit_id)
                  ? prev
                  : [...prev, payload.habit_id]
              );
            } else {
              setCompletedHabits((prev) =>
                prev.filter((id) => id !== payload.habit_id)
              );
            }
          }
        }
        // DELETED COMPLETION
        else if (evs.includes("databases.*.collections.*.documents.*.delete")) {
          if (payload.user_id === user.$id && payload.habit_id) {
            setCompletedHabits((prev) =>
              prev.filter((id) => id !== payload.habit_id)
            );
          }
        }
      }
    );

    // initial fetch to populate UI (in case we missed events)
    fetchHabits();
    fetchTodayCompletions();

    // cleanup
    return () => {
      try {
        habitsSubscription();
      } catch (e) {
        /* ignore */
      }
      try {
        completionsSubscription();
      } catch (e) {
        /* ignore */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchHabits = async () => {
    if (!user) return;
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        HABITS_COLLECTION_ID,
        [Query.equal("user_id", user.$id)]
      );
      setHabits(response.documents as Habit[]);
    } catch (error) {
      console.error("fetchHabits error", error);
    }
  };

  const fetchTodayCompletions = async () => {
    if (!user) return;
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const response = await databases.listDocuments(
        DATABASE_ID,
        COMPLETIONS_COLLECTION_ID,
        [
          Query.equal("user_id", user.$id),
          Query.greaterThanEqual("completed_at", today.toISOString()),
        ]
      );
      const completions = response.documents as HabitCompletion[];
      setCompletedHabits(completions.map((c) => c.habit_id));
    } catch (error) {
      console.error("fetchTodayCompletions error", error);
    }
  };

  const handleDeleteHabit = async (id: string) => {
    try {
      // optimistic local remove (realtime will also remove)
      setHabits((prev) => prev.filter((h) => h.$id !== id));
      setCompletedHabits((prev) => prev.filter((hid) => hid !== id));
      await databases.deleteDocument(DATABASE_ID, HABITS_COLLECTION_ID, id);
    } catch (error) {
      console.error("handleDeleteHabit error", error);
    }
  };

  const handleCompleteHabit = async (id: string) => {
    if (!user || completedHabits.includes(id)) return;
    try {
      const currentDate = new Date().toISOString();
      // optimistic: mark complete locally
      setCompletedHabits((prev) => (prev.includes(id) ? prev : [...prev, id]));
      const habit = habits.find((h) => h.$id === id);
      if (habit) {
        setHabits((prev) =>
          prev.map((h) =>
            h.$id === id
              ? {
                  ...h,
                  streak_count: (h.streak_count || 0) + 1,
                  last_completed: currentDate,
                }
              : h
          )
        );
      }

      await databases.createDocument(
        DATABASE_ID,
        COMPLETIONS_COLLECTION_ID,
        ID.unique(),
        {
          habit_id: id,
          user_id: user.$id,
          completed_at: currentDate,
        }
      );

      if (habit) {
        await databases.updateDocument(DATABASE_ID, HABITS_COLLECTION_ID, id, {
          streak_count: (habit.streak_count || 0) + 1,
          last_completed: currentDate,
        });
      }
    } catch (error) {
      console.error("handleCompleteHabit error", error);
    }
  };

  const isHabitCompleted = (habitId: string) =>
    completedHabits.includes(habitId);

  const renderRightActions = (habitId: string) => (
    <View style={styles.swipeActionRight}>
      {isHabitCompleted(habitId) ? (
        <Text style={{ color: "#fff" }}> Completed!</Text>
      ) : (
        <MaterialCommunityIcons
          name="check-circle-outline"
          size={32}
          color={"#fff"}
        />
      )}
    </View>
  );

  const renderLeftActions = () => (
    <View style={styles.swipeActionLeft}>
      <MaterialCommunityIcons
        name="trash-can-outline"
        size={32}
        color={"#fff"}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.title}>
          {" "}
          Today's Habits
        </Text>
        <Button mode="text" onPress={signOut} icon={"logout"}>
          Sign Out
        </Button>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No Habits yet. Add your first Habit!
            </Text>
          </View>
        ) : (
          habits.map((habit) => (
            <Swipeable
              ref={(ref) => {
                swipeableRefs.current[habit.$id] = ref;
              }}
              key={habit.$id}
              overshootLeft={false}
              overshootRight={false}
              renderLeftActions={renderLeftActions}
              renderRightActions={() => renderRightActions(habit.$id)}
              onSwipeableOpen={(direction) => {
                if (direction === "left") {
                  handleDeleteHabit(habit.$id);
                } else if (direction === "right") {
                  handleCompleteHabit(habit.$id);
                }

                swipeableRefs.current[habit.$id]?.close();
              }}
            >
              <Surface
                style={[
                  styles.card,
                  isHabitCompleted(habit.$id) && styles.cardCompleted,
                ]}
                elevation={0}
              >
                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle}> {habit.title}</Text>
                  <Text style={styles.cardDescription}>
                    {" "}
                    {habit.description}
                  </Text>
                  <View style={styles.cardFooter}>
                    <View style={styles.streakBadge}>
                      <MaterialCommunityIcons
                        name="fire"
                        size={18}
                        color={"#ff9800"}
                      />
                      <Text style={styles.streakText}>
                        {habit.streak_count} day streak
                      </Text>
                    </View>
                    <View style={styles.frequencyBadge}>
                      <Text style={styles.frequencyText}>
                        {habit.frequency?.charAt(0).toUpperCase() +
                          habit.frequency?.slice(1)}
                      </Text>
                    </View>
                  </View>
                </View>
              </Surface>
            </Swipeable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontWeight: "bold",
  },

  card: {
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: "#f7f2fa",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },

  cardCompleted: {
    opacity: 0.6,
  },
  cardContent: {
    padding: 20,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#22223b",
  },
  cardDescription: {
    fontSize: 15,
    marginBottom: 16,
    color: "#6c6c80",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff3e0",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  streakText: {
    marginLeft: 6,
    color: "#ff9800",
    fontWeight: "bold",
    fontSize: 14,
  },
  frequencyBadge: {
    backgroundColor: "#ede7f6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  frequencyText: {
    color: "#7c4dff",
    fontWeight: "bold",
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyStateText: {
    color: "#666666",
  },
  swipeActionLeft: {
    justifyContent: "center",
    alignItems: "flex-start",
    flex: 1,
    backgroundColor: "#e53935",
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingLeft: 16,
  },
  swipeActionRight: {
    justifyContent: "center",
    alignItems: "flex-end",
    flex: 1,
    backgroundColor: "#4caf50",
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingRight: 16,
  },
});