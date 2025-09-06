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
}

export interface TimetableEntry {
  subject: string;
  faculty: string;
  batch: number;
}

export interface Timetable {
  [key: string]: TimetableEntry | any; // key is `${dayIndex}-${timeIndex}`
  errors: { [classId: string]: string };
}

function parseFaculties(facultiesStr: string): { [subject: string]: string } {
  const assignments: { [subject: string]: string } = {};
  facultiesStr.split(',').forEach(part => {
    const match = part.trim().match(/(.+)\s\((.+)\)/);
    if (match) {
      const faculty = match[1].trim();
      const subject = match[2].trim();
      assignments[subject] = faculty;
    }
  });
  return assignments;
}

function parseClassesPerWeek(classesStr: string): { [subject: string]: number } {
  const counts: { [subject: string]: number } = {};
  classesStr.split(',').forEach(part => {
    const [subject, count] = part.split(':');
    if (subject && count) {
      counts[subject.trim()] = parseInt(count.trim(), 10);
    }
  });
  return counts;
}

export function generateTimetable(input: TimetableFormSchema): Timetable {
  const {
    classrooms,
    batches,
    subjects: subjectsStr,
    maxClassesPerDay,
    classesPerSubjectPerWeek: classesPerWeekStr,
    faculties: facultiesStr,
    constraints: constraintsStr,
  } = input;

  const subjects = subjectsStr.split(',').map(s => s.trim());
  const faculties = parseFaculties(facultiesStr);
  const classesPerWeek = parseClassesPerWeek(classesPerWeekStr);

  // 1. Create all class instances to be scheduled
  const classesToSchedule: Class[] = [];
  for (let batch = 1; batch <= batches; batch++) {
    for (const subject of subjects) {
      const count = classesPerWeek[subject] || 0;
      for (let i = 0; i < count; i++) {
        const isLab = (constraintsStr || '').toLowerCase().includes(subject.toLowerCase() + ' lab');
        classesToSchedule.push({
          id: `${subject}-B${batch}-${i}`,
          subject,
          faculty: faculties[subject] || 'N/A',
          batch,
          duration: isLab ? 2 : 1,
        });
      }
    }
  }

  // Sort classes: labs first, then by batch
  classesToSchedule.sort((a, b) => {
    if (a.duration !== b.duration) return b.duration - a.duration;
    return a.batch - b.batch;
  });

  const timetable: Timetable = { errors: {} };
  const numDays = 5;
  const numTimeSlotsPerDay = 8; // e.g., 9am to 5pm

  // This represents the state of the timetable grid
  const scheduleGrid: (Class[] | undefined)[][][] = Array(numDays)
    .fill(null)
    .map(() =>
      Array(numTimeSlotsPerDay)
        .fill(null)
        .map(() => Array(classrooms).fill(undefined))
    );

  // Heuristic: try to place classes
  for (const currentClass of classesToSchedule) {
    let placed = false;
    // Iterate through all possible time slots to find a valid spot
    for (let day = 0; day < numDays; day++) {
      for (let time = 0; time <= numTimeSlotsPerDay - currentClass.duration; time++) {
        // Constraint: No classes on Friday afternoon
        if (day === 4 && time >= 4 && (constraintsStr || '').toLowerCase().includes('no classes on friday afternoon')) {
            continue;
        }

        for (let room = 0; room < classrooms; room++) {
          if (isValidPlacement(scheduleGrid, currentClass, day, time, room, maxClassesPerDay)) {
            // Place the class
            for (let i = 0; i < currentClass.duration; i++) {
              if(!scheduleGrid[day][time + i][room]) {
                scheduleGrid[day][time + i][room] = [];
              }
              scheduleGrid[day][time + i][room]!.push(currentClass);
            }
            
            const entry: TimetableEntry = {
              subject: currentClass.subject,
              faculty: currentClass.faculty,
              batch: currentClass.batch,
            };

            // For simplicity, we'll just add the first part of a long class to the timetable view
            const key = `${day}-${time}`;
            timetable[key] = entry;

            placed = true;
            break; // room loop
          }
        }
        if (placed) break; // time loop
      }
      if (placed) break; // day loop
    }

    if (!placed) {
      timetable.errors[currentClass.id] = `Could not schedule: ${currentClass.subject} for Batch ${currentClass.batch}.`;
    }
  }

  return timetable;
}

function isValidPlacement(
  grid: (Class[] | undefined)[][][],
  cls: Class,
  day: number,
  time: number,
  room: number,
  maxClassesPerDay: number
): boolean {
  // Check for time slot availability and duration
  for (let i = 0; i < cls.duration; i++) {
    if (time + i >= grid[day].length || (grid[day][time + i][room] && grid[day][time + i][room]!.length > 0)) {
      return false; // Slot or part of it is already occupied in this room
    }
  }

  // Check for conflicts in all rooms at the proposed time(s)
  for (let i = 0; i < cls.duration; i++) {
    for(let r = 0; r < grid[day][time+i].length; r++) {
        const scheduledClasses = grid[day][time + i][r];
        if (scheduledClasses) {
            for(const scheduled of scheduledClasses) {
                 // Conflict: Same batch has another class at the same time
                if (scheduled.batch === cls.batch) return false;
                // Conflict: Same faculty has another class at the same time
                if (scheduled.faculty === cls.faculty) return false;
            }
        }
    }
  }

  // Check max classes per day for the batch
  let dailyClassCount = 0;
  for (let t = 0; t < grid[day].length; t++) {
    for (let r = 0; r < grid[day][t].length; r++) {
        const scheduledClasses = grid[day][t][r];
        if(scheduledClasses) {
            if (scheduledClasses.some(c => c.batch === cls.batch)) {
                dailyClassCount++;
            }
        }
    }
  }
  // If we place this class, will it exceed the max?
  if (dailyClassCount + 1 > maxClassesPerDay) {
    return false;
  }

  return true;
}
