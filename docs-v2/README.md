# NeatBoard Documentation

> Comprehensive technical and user documentation for the NeatBoard platform.

**Version:** 2.0  
**Last Updated:** February 2026  
**Repository:** github.com/anomalyco/neatboard

---

## Documentation Structure

This documentation is organized into the following sections:

### 01 - Overview

Business and product context for all stakeholders.

| Document                                                | Description                                                    | Audience                          |
| ------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------- |
| [Executive Summary](./01-overview/executive-summary.md) | High-level product overview, value proposition, business goals | Stakeholders, Executives, Product |
| [Product Vision](./01-overview/product-vision.md)       | Long-term product direction and roadmap                        | Product, Engineering              |
| [Glossary](./01-overview/glossary.md)                   | Key terms and definitions                                      | All                               |

### 02 - Product

Product requirements and feature specifications.

| Document                                              | Description                                            | Audience                 |
| ----------------------------------------------------- | ------------------------------------------------------ | ------------------------ |
| [Product Requirements (PRD)](./02-product/prd.md)     | Complete feature requirements with acceptance criteria | Product, Engineering, QA |
| [User Stories](./02-product/user-stories.md)          | All user stories organized by feature                  | Product, Engineering     |
| [Feature Specifications](./02-product/feature-specs/) | Detailed specs for each major feature                  | Engineering              |

### 03 - Technical

Architecture and technical documentation for developers.

| Document                                               | Description                                     | Audience              |
| ------------------------------------------------------ | ----------------------------------------------- | --------------------- |
| [System Architecture](./03-technical/architecture.md)  | High-level system design and component overview | Engineering           |
| [Technology Stack](./03-technical/tech-stack.md)       | All technologies and dependencies               | Engineering           |
| [Database Schema](./03-technical/database-schema.md)   | Complete database documentation                 | Engineering           |
| [Module Structure](./03-technical/module-structure.md) | Code organization and module responsibilities   | Engineering           |
| [Security Guide](./03-technical/security.md)           | Security implementation details                 | Engineering, Security |

### 04 - API

API documentation for integration developers.

| Document                                 | Description                                     | Audience   |
| ---------------------------------------- | ----------------------------------------------- | ---------- |
| [API Overview](./04-api/overview.md)     | Authentication, rate limiting, response formats | Developers |
| [Admin API](./04-api/admin-api.md)       | Admin panel endpoints                           | Developers |
| [Board API](./04-api/board-api.md)       | Job board and referral endpoints                | Developers |
| [Internal API](./04-api/internal-api.md) | Internal services API                           | Developers |

### 05 - Database

Detailed database documentation.

| Document                                               | Description                      | Audience    |
| ------------------------------------------------------ | -------------------------------- | ----------- |
| [Schema Reference](./05-database/schema.md)            | Complete Prisma schema reference | Engineering |
| [Entity Relationships](./05-database/relationships.md) | ERD and relationships            | Engineering |

### 06 - Guides

How-to guides for common tasks.

| Document                                          | Description                         | Audience           |
| ------------------------------------------------- | ----------------------------------- | ------------------ |
| [Developer Setup](./06-guides/developer-setup.md) | Local development setup             | Developers         |
| [Docker Setup](./06-guides/docker.md)             | Run entire app with Docker          | Developers, Teams  |
| [Deployment Guide](./06-guides/deployment.md)     | Production deployment instructions  | DevOps             |
| [Scraper Configuration](./06-guides/scraper.md)   | Job scraper setup and configuration | DevOps, Operations |

### 07 - Manuals

User-facing manuals.

| Document                                           | Description                   | Audience  |
| -------------------------------------------------- | ----------------------------- | --------- |
| [User Manual](./07-manuals/user-manual.md)         | End-user guide for candidates | Users     |
| [Admin Manual](./07-manuals/admin-manual.md)       | Admin panel guide             | Admins    |
| [Referrer Manual](./07-manuals/referrer-manual.md) | Guide for referrers           | Referrers |

### 08 - Troubleshooting

Problem-solving and FAQ.

| Document                                                         | Description                 | Audience             |
| ---------------------------------------------------------------- | --------------------------- | -------------------- |
| [FAQ](./08-troubleshooting/faq.md)                               | Frequently asked questions  | All                  |
| [Troubleshooting Guide](./08-troubleshooting/troubleshooting.md) | Common issues and solutions | Support, Engineering |

---

## Quick Links

### For Stakeholders

- [Executive Summary](./01-overview/executive-summary.md)
- [Product Vision](./01-overview/product-vision.md)
- [User Manual](./07-manuals/user-manual.md)

### For Product Team

- [PRD](./02-product/prd.md)
- [User Stories](./02-product/user-stories.md)
- [Feature Specifications](./02-product/feature-specs/)

### For Engineers

- [Architecture](./03-technical/architecture.md)
- [API Documentation](./04-api/overview.md)
- [Database Schema](./05-database/schema.md)
- [Developer Setup](./06-guides/developer-setup.md)

### For Operations

- [Deployment Guide](./06-guides/deployment.md)
- [Scraper Configuration](./06-guides/scraper.md)
- [Admin Manual](./07-manuals/admin-manual.md)

---

## Version History

| Version | Date     | Changes                                                     |
| ------- | -------- | ----------------------------------------------------------- |
| 2.0     | Feb 2026 | Complete rewrite - Admin Portal, Referral System, Phase 1-4 |
| 1.0     | 2024     | Initial release - Resume Builder, Job Board                 |

---

## Contributing

To update this documentation:

1. Create a branch from `main`
2. Make changes to relevant files in `docs-v2/`
3. Submit a Pull Request
4. After merge, documentation deploys automatically

For questions, contact the NeatBoard team.

---

_This documentation is maintained by the NeatBoard Engineering Team._
