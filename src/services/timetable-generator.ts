// src/services/timetable-generator.ts
import type { TimetableFormSchema } from '@/lib/types';

interface Class {
  id: string;
  subject: string;
  faculty: string;
  batch: number;
  duration: number; // in slots
}

interface TimeSlot {
  day: number; // 0=Mon, 1=Tue, ...
  time: number; // 0=9-10, 1=10-11, ...
  room: number;
}

export interface TimetableEntry {
  subject: string;
  faculty: string;
  batch: number;
}

export interface Timetable {
  [key: string]: TimetableEntry | any; // key is `${dayIndex}-${timeIndex}` for a specific batch/view
  errors: { [classId: string]: string };
}

// --- Data Parsing Functions ---

function parseFaculties(facultiesStr: string): Map<string, string> {
  const facultyMap = new Map<string, string>();
  facultiesStr.split(',').forEach(part => {
    const match = part.trim().match(/(.+)\s\((.+)\)/);
    if (match) {
      const faculty = match[1].trim();
      const subject = match[2].trim();
      facultyMap.set(subject, faculty);
    }
  });
  return facultyMap;
}

function parseClassesPerWeek(classesStr: string): Map<string, number> {
  const classesMap = new Map<string, number>();
  classesStr.split(',').forEach(part => {
    const [subject, count] = part.split(':');
    if (subject && count) {
      classesMap.set(subject.trim(), parseInt(count.trim(), 10));
    }
  });
  return classesMap;
}

// --- Core Algorithm ---

export function generateTimetable(input: TimetableFormSchema): Timetable {
  // --- 1. Initialization and Data Preparation ---
  const {
    classrooms: numClassrooms,
    batches: numBatches,
    subjects: subjectsStr,
    maxClassesPerDay,
    classesPerSubjectPerWeek: classesPerWeekStr,
    faculties: facultiesStr,
    constraints: constraintsStr,
  } = input;

  const subjects = subjectsStr.split(',').map(s => s.trim());
  const facultyMap = parseFaculties(facultiesStr);
  const classesPerWeekMap = parseClassesPerWeek(classesPerWeekStr);
  const constraints = (constraintsStr || '').toLowerCase();

  const numDays = 5;
  const numSlotsPerDay = 8; // 9am to 5pm

  // --- 2. Create Classes to Schedule ---
  const classesToSchedule: Class[] = [];
  for (let batch = 1; batch <= numBatches; batch++) {
    for (const subject of subjects) {
      const count = classesPerWeekMap.get(subject) || 0;
      for (let i = 0; i < count; i++) {
        const isLab = constraints.includes(subject.toLowerCase() + ' lab');
        classesToSchedule.push({
          id: `${subject}-B${batch}-${i}`,
          subject,
          faculty: facultyMap.get(subject) || 'N/A',
          batch,
          duration: isLab ? 2 : 1,
        });
      }
    }
  }

  // Heuristic: Schedule more constrained classes first (labs, then more frequent classes)
  classesToSchedule.sort((a, b) => {
    if (a.duration !== b.duration) return b.duration - a.duration;
    const countA = classesPerWeekMap.get(a.subject) || 0;
    const countB = classesPerWeekMap.get(b.subject) || 0;
    if (countA !== countB) return countB - countA;
    return a.batch - b.batch;
  });

  // --- 3. Setup Scheduling State ---
  const finalTimetable: Timetable = { errors: {} };
  const schedule: Map<string, Class> = new Map(); // key: `${day}-${time}-${room}`, val: Class
  const facultySchedule: Map<string, string> = new Map(); // key: `${day}-${time}-${faculty}`, val: classId
  const batchSchedule: Map<string, string> = new Map(); // key: `${day}-${time}-${batch}`, val: classId
  const batchDailyCount: Map<string, number> = new Map(); // key: `${day}-${batch}`, val: count


  // --- 4. Placement Loop ---
  for (const currentClass of classesToSchedule) {
    let placed = false;
    for (let day = 0; day < numDays; day++) {
      for (let time = 0; time <= numSlotsPerDay - currentClass.duration; time++) {
        // Apply hard constraints
        if (day === 4 && time >= 4 && constraints.includes('no classes on friday afternoon')) {
          continue; // Skip Friday afternoon
        }

        for (let room = 0; room < numClassrooms; room++) {
          if (isValidPlacement(currentClass, day, time, room, {schedule, facultySchedule, batchSchedule, batchDailyCount, maxClassesPerDay})) {
            // --- Place the class and update state ---
            for (let i = 0; i < currentClass.duration; i++) {
              const slotTime = time + i;
              schedule.set(`${day}-${slotTime}-${room}`, currentClass);
              facultySchedule.set(`${day}-${slotTime}-${currentClass.faculty}`, currentClass.id);
              batchSchedule.set(`${day}-${slotTime}-${currentClass.batch}`, currentClass.id);
            }
             const dailyCountKey = `${day}-${currentClass.batch}`;
             batchDailyCount.set(dailyCountKey, (batchDailyCount.get(dailyCountKey) || 0) + 1);

            placed = true;
            break; // room loop
          }
        }
        if (placed) break; // time loop
      }
      if (placed) break; // day loop
    }

    if (!placed) {
      finalTimetable.errors[currentClass.id] = `Could not schedule: ${currentClass.subject} for Batch ${currentClass.batch}. No available slot found.`;
    }
  }

  // --- 5. Format Output ---
  // This part is tricky because one slot can have multiple classes in different rooms.
  // For this simplified view, we will just show one class per slot+batch.
  // A more complex UI would be needed to show all rooms.
  for(let batch = 1; batch <= numBatches; batch++) {
      for (let day = 0; day < numDays; day++) {
        for (let time = 0; time < numSlotsPerDay; time++) {
           const classId = batchSchedule.get(`${day}-${time}-${batch}`);
           if (classId) {
             // This is not perfect, as it won't show the room, and will overwrite if multiple batches have classes.
             // We will create a flat structure for the simple table view. Let's assume one batch for now.
             for(let room = 0; room < numClassrooms; room++){
                const c = schedule.get(`${day}-${time}-${room}`);
                if(c && c.batch === 1) { // Hardcoding to show batch 1's timetable in the view
                    finalTimetable[`${day}-${time}`] = { subject: c.subject, faculty: c.faculty, batch: c.batch };
                }
             }
           }
        }
      }
  }


  return finalTimetable;
}

interface ScheduleState {
    schedule: Map<string, Class>;
    facultySchedule: Map<string, string>;
    batchSchedule: Map<string, string>;
    batchDailyCount: Map<string, number>;
    maxClassesPerDay: number;
}

function isValidPlacement(
  cls: Class,
  day: number,
  time: number,
  room: number,
  state: ScheduleState
): boolean {
  const { schedule, facultySchedule, batchSchedule, batchDailyCount, maxClassesPerDay } = state;

  // 1. Check daily class limit for the batch
  const dailyCount = batchDailyCount.get(`${day}-${cls.batch}`) || 0;
  if (dailyCount >= maxClassesPerDay) {
    return false;
  }

  // 2. Check all slots required by the class duration
  for (let i = 0; i < cls.duration; i++) {
    const slotTime = time + i;

    // Check if room is occupied
    if (schedule.has(`${day}-${slotTime}-${room}`)) {
      return false;
    }

    // Check if faculty is busy elsewhere
    if (facultySchedule.has(`${day}-${slotTime}-${cls.faculty}`)) {
      return false;
    }

    // Check if batch is busy elsewhere
    if (batchSchedule.has(`${day}-${slotTime}-${cls.batch}`)) {
      return false;
    }
  }

  return true;
}
