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
    title: "Google Data Analytics Professional Certificate",
    issuer: "Google, on Coursera",
    covers: "The basics of analysis: cleaning data, SQL, R and Tableau.",
    url: "https://www.coursera.org/professional-certificates/google-data-analytics",
    status: "planned",
  },
  {
    title: "Power BI Data Analyst Associate",
    issuer: "Microsoft (exam PL-300)",
    covers: "Preparing and modeling data, then turning it into reports people can use.",
    url: "https://learn.microsoft.com/en-us/credentials/certifications/data-analyst-associate/",
    status: "planned",
  },
  {
    title: "Fabric Data Engineer Associate",
    issuer: "Microsoft (exam DP-700)",
    covers: "Moving and transforming data with SQL and PySpark, and keeping pipelines running.",
    url: "https://learn.microsoft.com/en-us/credentials/certifications/fabric-data-engineer-associate/",
    status: "planned",
  },
];

/** Newest first. */
export const EARNED = CERTIFICATES.filter((c): c is EarnedCertificate => c.status === "earned").sort((a, b) =>
  b.earnedOn.localeCompare(a.earnedOn),
);

export const UPCOMING = CERTIFICATES.filter((c): c is PlannedCertificate => c.status !== "earned");
