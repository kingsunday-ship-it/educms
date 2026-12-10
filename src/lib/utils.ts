import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Subject, Score } from "../types";
import { calculateGrade } from "../mock-data";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateAggregate(studentId: string, subjects: Subject[], scores: Score[]) {
  const studentScores = scores.filter(s => s.studentId === studentId);
  
  const gradedScores = studentScores.map(s => {
    const subject = subjects.find(sub => sub.id === s.subjectId);
    const classTotal = (s.test1 || 0) + (s.groupWork || 0) + (s.test2 || 0) + (s.project || 0);
    const total = (classTotal * 0.5) + ((s.examScore || 0) * 0.5);
    const { grade } = calculateGrade(total);
    return {
      subjectName: subject?.name || 'Unknown',
      grade: parseInt(grade) || 9,
      subjectId: s.subjectId
    };
  });

  const categories = {
    english: (name: string) => name.toLowerCase().includes('english'),
    maths: (name: string) => name.toLowerCase().includes('math'),
    science: (name: string) => name.toLowerCase().includes('science'),
    socialOrHistory: (name: string) => name.toLowerCase().includes('social') || name.toLowerCase().includes('history')
  };

  const usedSubjectIds = new Set<string>();
  const coreGrades: number[] = [];

  // Identify core subjects (best grade for each category)
  Object.values(categories).forEach(check => {
    const matches = gradedScores
      .filter(gs => check(gs.subjectName) && !usedSubjectIds.has(gs.subjectId))
      .sort((a, b) => a.grade - b.grade);
    
    if (matches.length > 0) {
      coreGrades.push(matches[0].grade);
      usedSubjectIds.add(matches[0].subjectId);
    } else {
      // Missing core subject - default to 9
      coreGrades.push(9);
    }
  });

  // Remaining subjects (electives)
  const electives = gradedScores
    .filter(gs => !usedSubjectIds.has(gs.subjectId))
    .sort((a, b) => a.grade - b.grade);

  // Take best 2 electives (standard for 6-subject aggregate)
  // If student has fewer than 2 electives, use 9 for the missing ones
  const bestElectives = [
    electives[0]?.grade || 9,
    electives[1]?.grade || 9
  ];

  return coreGrades.reduce((a, b) => a + b, 0) + bestElectives.reduce((a, b) => a + b, 0);
}
