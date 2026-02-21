# Glossary

> Key terms and definitions used throughout NeatBoard.

---

## A

**Admin**  
A user with elevated privileges to manage the NeatBoard platform. Admins can access the Admin Portal to manage users, companies, jobs, and platform settings.

**Application**  
A job application submitted by a candidate through NeatBoard. Contains resume, status, and interview notes.

**Application Stage**  
The current status of a job application in the pipeline. Stages include: Applied, Phone Screen, Interview, Offer, Rejected, Withdrawn.

**Applicant Tracking System (ATS)**  
Software used by employers to manage job postings and applications. NeatBoard integrates with Greenhouse, Lever, Workday, and other ATS systems.

**ATS Adapter**  
A module that scrapes job listings from a specific ATS provider (e.g., Greenhouse adapter, Lever adapter).

---

## B

**Board (Job Board)**  
The NeatBoard section where users browse and search job listings from integrated companies.

---

## C

**Candidate**  
A user actively looking for employment. May have a CandidateProfile with skills, experience, and target roles.

**Career Page**  
A company's dedicated page for job listings, typically integrated with their ATS.

**Company**  
An employer organization on NeatBoard. Can have multiple job listings and referrer profiles.

---

## D

**Domain (Allowed Domain)**  
Email domains allowed for user registration. Admins can manage allowed domains to restrict sign-ups to specific organizations.

---

## E

**Executive Summary**  
A high-level document for stakeholders that provides an overview of the NeatBoard product, business goals, and value proposition.

---

## K

**Kanban**  
A visual project management method used in the Application Tracker. Users drag applications between columns (stages) to track progress.

---

## M

**Master Resume**  
The primary resume created by a user. From the master resume, users can generate job-specific versions tailored to different positions.

**Match Score**  
A numerical score (0-100) indicating how well a candidate's profile matches a referrer's requirements. Based on skill overlap, experience level, and other factors.

---

## N

**NeatboardRole**  
User role types in the system:

- CANDIDATE: Job seeker
- REFERRER: Employee who can refer others
- BOTH: User with both candidate and referrer capabilities
- ADMIN: Platform administrator

---

## P

**PDF Export**  
The process of converting a resume to a downloadable PDF file using React PDF.

**Premium Subscription**  
A paid tier that provides additional features beyond the free plan.

**Prisma**  
The ORM (Object-Relational Mapping) tool used for database operations in NeatBoard.

---

## R

**Referral**  
A connection between a candidate and a referrer. Can be in various states: Pending, Accepted, Declined, Referred, Completed.

**Referral Bounty**  
The monetary reward paid to a referrer when their referred candidate is hired.

**Referrer**  
An employee who can refer candidates to their company. Must have a ReferrerProfile and be verified by an admin.

**Resume**  
A document containing a user's professional background. In NeatBoard, a Resume contains one or more ResumeVersions.

**ResumeVersion**  
A specific version of a resume, potentially tailored for a particular job application.

---

## S

**Saved Job**  
A job listing bookmarked by a user for later viewing.

**Scrape/Scraper**  
The automated process of collecting job listings from company career pages or ATS systems.

**Scrape Log**  
A record of a scraping operation, including status, jobs found, and any errors.

**Server Actions**  
Next.js feature allowing server-side code to be called directly from React components.

---

## T

**Tailoring**  
The process of customizing a resume for a specific job application by highlighting relevant skills and experience.

**Template (Resume Template)**  
A pre-designed resume layout. NeatBoard offers 6 templates: ATS Single, Modern Two Column, Compact Pro, Creative Portfolio, Executive Minimal, Tech Modern.

---

## U

**User**  
Any registered account on NeatBoard. Can be a Candidate, Referrer, or Admin (or a combination).

---

## V

**Version (Resume Version)**  
See ResumeVersion.

---

## Related Documentation

- [Executive Summary](./01-overview/executive-summary.md)
- [Product Requirements](./02-product/prd.md)
- [Technical Architecture](./03-technical/architecture.md)
- [Database Schema](./05-database/schema.md)
