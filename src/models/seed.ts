import type { Message, MessageAttachment, Person } from "./types"

export function createInitialPeople(): Person[] {
  return [
    { id: "maya", name: "Maya Chen", email: "maya@relay.demo", title: "Chief Executive", bio: "Leading the people and priorities behind Relay.", department: "Executive", role: "Top head", notifications: true, online: true, avatarColor: "lilac" },
    { id: "alex", name: "Alex Morgan", email: "alex@relay.demo", title: "Operations Lead", bio: "Keeping the daily operation moving.", department: "Operations", role: "Department head", notifications: true, online: true, avatarColor: "sand" },
    { id: "jordan", name: "Jordan Lee", email: "jordan@relay.demo", title: "Operations Coordinator", bio: "Coordinating shifts and handovers.", department: "Operations", role: "Member", notifications: true, online: true, avatarColor: "violet" },
    { id: "sam", name: "Sam Rivera", email: "sam@relay.demo", title: "Driver", bio: "On the road early and back before dark.", department: "Operations", role: "Member", notifications: false, online: false, avatarColor: "plum" },
    { id: "priya", name: "Priya Shah", email: "priya@relay.demo", title: "Logistics Lead", bio: "Making sure every route is covered.", department: "Logistics", role: "Department head", notifications: true, online: true, avatarColor: "lilac" },
    { id: "taylor", name: "Taylor Brooks", email: "taylor@relay.demo", title: "Driver", bio: "Friday schedules and depot handovers.", department: "Logistics", role: "Member", notifications: true, online: true, avatarColor: "sand" },
    { id: "drew", name: "Drew Ellis", email: "drew@relay.demo", title: "People Lead", bio: "Hiring, onboarding and team care.", department: "People", role: "Department head", notifications: false, online: false, avatarColor: "violet" },
    { id: "admin", name: "Robin Parker", email: "admin@relay.demo", title: "Workspace Administrator", bio: "Keeping Relay running for everyone.", department: "Executive", role: "Administrator", notifications: true, online: true, avatarColor: "plum" },
  ]

}

export function createSampleMessages(now: number): Message[] {
  const minute = 60_000
  const hour = 60 * minute
  const scheduleText = "Route,Driver,Start\nNorth,Taylor,07:00\nSouth,Kai,07:30"
  const handoverText = "Night shift handover\n\n- All stations staffed\n- Dock 3 maintenance complete"
  const schedule: MessageAttachment = { id: "friday-schedule", name: "friday-schedule.csv", size: scheduleText.length, type: "text/csv", content: scheduleText }
  const handover: MessageAttachment = { id: "handover-notes", name: "handover-notes.txt", size: handoverText.length, type: "text/plain", content: handoverText }
  return [
    { id: "m1", from: "maya", to: [{ id: "alex", delivered: now - 26 * hour, read: now - 26 * hour + 4 * minute }], body: "Morning Alex. Could you send me the Operations priorities ahead of Monday’s leadership briefing?", time: now - 26 * hour, files: [] },
    { id: "m2", from: "alex", to: [{ id: "maya", delivered: now - 25.9 * hour, read: now - 25.8 * hour }], body: "Of course. I’ll pull them together with the team today.", time: now - 25.9 * hour, files: [] },
    { id: "m3", from: "priya", to: [{ id: "alex", delivered: now - 5 * hour, read: now - 4.9 * hour }], body: "We’re short two drivers on Thursday. Could Operations lend support?", time: now - 5 * hour, files: [] },
    { id: "m4", from: "alex", to: [{ id: "priya", delivered: now - 4.8 * hour, read: now - 4.7 * hour }], body: "Yes. I’ll confirm names by tomorrow morning.", time: now - 4.8 * hour, files: [] },
    { id: "m5", from: "alex", to: [{ id: "jordan", delivered: now - 3 * hour, read: now - 2.8 * hour }, { id: "sam" }], body: "Team, please share your top three priorities for this week by Thursday.", time: now - 3 * hour, files: [] },
    { id: "m6", from: "maya", to: [{ id: "priya", delivered: now - 2 * hour }], body: "Priya, great work on the regional rollout. Keep Alex updated on resourcing.", time: now - 2 * hour, files: [] },
    { id: "m7", from: "taylor", to: [{ id: "priya", delivered: now - 90 * minute }], body: "Friday’s delivery schedule is attached.", time: now - 90 * minute, files: [schedule] },
    { id: "m8", from: "maya", to: [{ id: "alex", delivered: now - 50 * minute }], body: "Thanks. Please flag any cross-team dependencies too. Logistics may need support next week.", time: now - 50 * minute, files: [] },
    { id: "m9", from: "jordan", to: [{ id: "alex", delivered: now - 35 * minute }], body: "Handover notes for the night shift are ready. Everything is on track.", time: now - 35 * minute, files: [handover] },
    { id: "m10", from: "jordan", to: [{ id: "sam" }], body: "Could you cover the 7am check-in tomorrow?", time: now - 20 * minute, files: [] },
    { id: "m11", from: "maya", to: [{ id: "drew" }], body: "Drew, please share the hiring plan for next quarter when you’re back.", time: now - 26 * hour, files: [] },
  ]
}
