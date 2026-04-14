import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

import * as schema from "../db/schema";

const sql = neon(process.env.DATABASE_URL!);
// @ts-ignore
const db = drizzle(sql, { schema });

const main = async () => {
  try {
    console.log("Seeding database");

    await Promise.all([
      db.delete(schema.userProgress),
      db.delete(schema.challenges),
      db.delete(schema.units),
      db.delete(schema.lessons),
      db.delete(schema.courses),
      db.delete(schema.challengeOptions),
      db.delete(schema.userSubscription),
    ]);

    // Insert courses
    const courses = await db
      .insert(schema.courses)
      .values([
        { title: "Spanish", imageSrc: "/es.svg" },
        { title: "German", imageSrc: "/de.svg" },
        { title: "Polish", imageSrc: "/pl.svg" },
      ])
      .returning();

    // For each course, insert units
    for (const course of courses) {
      const units = await db
        .insert(schema.units)
        .values([
          {
            courseId: course.id,
            title: "Unit 1",
            description: `Learn the basics of ${course.title}`,
            order: 1,
          },
          {
            courseId: course.id,
            title: "Unit 2",
            description: `Learn intermediate ${course.title}`,
            order: 2,
          },
        ])
        .returning();

      // For each unit, insert lessons
      for (const unit of units) {
        const lessons = await db
          .insert(schema.lessons)
          .values([
            { unitId: unit.id, title: "Nouns", order: 1 },
            { unitId: unit.id, title: "Verbs", order: 2 },
            { unitId: unit.id, title: "Adjectives", order: 3 },
            { unitId: unit.id, title: "Phrases", order: 4 },
            { unitId: unit.id, title: "Sentences", order: 5 },
          ])
          .returning();

        // For each lesson, insert challenges
        for (const lesson of lessons) {
          const challenges = await db
            .insert(schema.challenges)
            .values([
              {
                lessonId: lesson.id,
                type: "SELECT",
                question: 'Which one of these is "the man"?',
                order: 1,
              },
              {
                lessonId: lesson.id,
                type: "SELECT",
                question: 'Which one of these is "the woman"?',
                order: 2,
              },
              {
                lessonId: lesson.id,
                type: "SELECT",
                question: 'Which one of these is "the boy"?',
                order: 3,
              },
              {
                lessonId: lesson.id,
                type: "ASSIST",
                question: '"the man"',
                order: 4,
              },
              {
                lessonId: lesson.id,
                type: "SELECT",
                question: 'Which one of these is "the zombie"?',
                order: 5,
              },
              {
                lessonId: lesson.id,
                type: "SELECT",
                question: 'Which one of these is "the robot"?',
                order: 6,
              },
              {
                lessonId: lesson.id,
                type: "SELECT",
                question: 'Which one of these is "the girl"?',
                order: 7,
              },
              {
                lessonId: lesson.id,
                type: "ASSIST",
                question: '"the zombie"',
                order: 8,
              },
            ])
            .returning();

          // ────────────────────────────────────────────────
          // Language-specific words and audio prefix
          let langPrefix = "es";
          let man = "el hombre";
          let woman = "la mujer";
          let boy = "el chico";
          let girl = "la niña";     // corrected spelling
          let zombie = "el zombie";
          let robot = "el robot";

          if (course.title === "German") {
            langPrefix = "de";
            man = "der Mann";
            woman = "die Frau";
            boy = "der Junge";
            girl = "das Mädchen";
            zombie = "der Zombie";
            robot = "der Roboter";
          } else if (course.title === "Polish") {
            langPrefix = "pl";
            man = "mężczyzna";
            woman = "kobieta";
            boy = "chłopiec";
            girl = "dziewczynka";
            zombie = "zombie";
            robot = "robot";
          }
          // ────────────────────────────────────────────────

          // For each challenge, insert challenge options
          for (const challenge of challenges) {
            if (challenge.order === 1) {
              await db.insert(schema.challengeOptions).values([
                {
                  challengeId: challenge.id,
                  correct: true,
                  text: man,
                  imageSrc: "/man.svg",
                  audioSrc: `/${langPrefix}_man.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: woman,
                  imageSrc: "/woman.svg",
                  audioSrc: `/${langPrefix}_woman.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: boy,
                  imageSrc: "/boy.svg",
                  audioSrc: `/${langPrefix}_boy.mp3`,
                },
              ]);
            }

            if (challenge.order === 2) {
              await db.insert(schema.challengeOptions).values([
                {
                  challengeId: challenge.id,
                  correct: true,
                  text: woman,
                  imageSrc: "/woman.svg",
                  audioSrc: `/${langPrefix}_woman.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: boy,
                  imageSrc: "/boy.svg",
                  audioSrc: `/${langPrefix}_boy.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: man,
                  imageSrc: "/man.svg",
                  audioSrc: `/${langPrefix}_man.mp3`,
                },
              ]);
            }

            if (challenge.order === 3) {
              await db.insert(schema.challengeOptions).values([
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: woman,
                  imageSrc: "/woman.svg",
                  audioSrc: `/${langPrefix}_woman.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: man,
                  imageSrc: "/man.svg",
                  audioSrc: `/${langPrefix}_man.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: true,
                  text: boy,
                  imageSrc: "/boy.svg",
                  audioSrc: `/${langPrefix}_boy.mp3`,
                },
              ]);
            }

            if (challenge.order === 4) {
              await db.insert(schema.challengeOptions).values([
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: woman,
                  audioSrc: `/${langPrefix}_woman.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: true,
                  text: man,
                  audioSrc: `/${langPrefix}_man.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: boy,
                  audioSrc: `/${langPrefix}_boy.mp3`,
                },
              ]);
            }

            if (challenge.order === 5) {
              await db.insert(schema.challengeOptions).values([
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: man,
                  imageSrc: "/man.svg",
                  audioSrc: `/${langPrefix}_man.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: woman,
                  imageSrc: "/woman.svg",
                  audioSrc: `/${langPrefix}_woman.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: true,
                  text: zombie,
                  imageSrc: "/zombie.svg",
                  audioSrc: `/${langPrefix}_zombie.mp3`,
                },
              ]);
            }

            if (challenge.order === 6) {
              await db.insert(schema.challengeOptions).values([
                {
                  challengeId: challenge.id,
                  correct: true,
                  text: robot,
                  imageSrc: "/robot.svg",
                  audioSrc: `/${langPrefix}_robot.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: zombie,
                  imageSrc: "/zombie.svg",
                  audioSrc: `/${langPrefix}_zombie.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: boy,
                  imageSrc: "/boy.svg",
                  audioSrc: `/${langPrefix}_boy.mp3`,
                },
              ]);
            }

            if (challenge.order === 7) {
              await db.insert(schema.challengeOptions).values([
                {
                  challengeId: challenge.id,
                  correct: true,
                  text: girl,
                  imageSrc: "/girl.svg",
                  audioSrc: `/${langPrefix}_girl.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: zombie,
                  imageSrc: "/zombie.svg",
                  audioSrc: `/${langPrefix}_zombie.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: man,
                  imageSrc: "/man.svg",
                  audioSrc: `/${langPrefix}_man.mp3`,
                },
              ]);
            }

            if (challenge.order === 8) {
              await db.insert(schema.challengeOptions).values([
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: woman,
                  audioSrc: `/${langPrefix}_woman.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: true,
                  text: zombie,
                  audioSrc: `/${langPrefix}_zombie.mp3`,
                },
                {
                  challengeId: challenge.id,
                  correct: false,
                  text: boy,
                  audioSrc: `/${langPrefix}_boy.mp3`,
                },
              ]);
            }
          }
        }
      }
    }

    console.log("Database seeded successfully");
  } catch (error) {
    console.error(error);
    throw new Error("Failed to seed database");
  }
};

main();