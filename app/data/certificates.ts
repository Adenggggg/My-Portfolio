type Base = {
  title: string;
  issuer: string;
  /** One short line on what it teaches or tests. */
  covers: string;
  /** Official page for the course or exam. */
  url: string;
};

export type PlannedCertificate = Base & { status: "planned" | "studying" };

export type EarnedCertificate = Base & {
  status: "earned";
  /** Year and month, e.g. "2027-03". */
  earnedOn: string;
  /** The public link that proves it's real (Coursera, Microsoft Learn, Credly...). */
  credentialUrl: string;
  /** Optional picture. Put the file in public/certificates/. */
  image?: { src: string; width: number; height: number };
};

export type Certificate = PlannedCertificate | EarnedCertificate;

/*
 * Listed in study order. As things change, edit the status:
 *   "planned" -> "studying" -> "earned"
 * "earned" also needs earnedOn and credentialUrl. The page does the rest.
 */
export const CERTIFICATES: Certificate[] = [
  {
    title: "Data Fundamentals",
    issuer: "IBM SkillsBuild",
    covers: "How data work fits together, plus cleaning, refining and visualizing data.",
    url: "https://www.credly.com/org/ibm-skillsbuild/badge/data-fundamentals",
    status: "planned",
  },
  {
    title: "Intro to SQL",
    issuer: "Kaggle Learn",
    covers: "Asking questions of real datasets with SQL, using Google BigQuery.",
    url: "https://www.kaggle.com/learn/intro-to-sql",
    status: "planned",
  },
  {
    title: "Python Certification",
    issuer: "freeCodeCamp",
    covers: "Python from the ground up, with five projects and a final exam.",
    url: "https://www.freecodecamp.org/learn/python-v9/",
    status: "planned",
  },
  {
    title: "Power BI Data Analyst Associate",
    issuer: "Microsoft Learn (exam PL-300)",
    covers: "Preparing and modeling data, then turning it into reports people can use.",
    url: "https://learn.microsoft.com/en-us/credentials/certifications/data-analyst-associate/",
    status: "planned",
  },
  {
    title: "dbt Fundamentals",
    issuer: "dbt Learn",
    covers: "Turning raw data into clean, tested tables that other people can rely on.",
    url: "https://learn.getdbt.com/courses/dbt-fundamentals",
    status: "planned",
  },
];

/** Newest first. */
export const EARNED = CERTIFICATES.filter((c): c is EarnedCertificate => c.status === "earned").sort((a, b) =>
  b.earnedOn.localeCompare(a.earnedOn),
);

export const UPCOMING = CERTIFICATES.filter((c): c is PlannedCertificate => c.status !== "earned");
