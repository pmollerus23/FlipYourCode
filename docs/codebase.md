# PortfolioApp Codebase Overview

## Purpose
PortfolioApp is a full-stack portfolio and showcase application designed to demonstrate advanced software engineering skills, modern web development practices, and robust cloud-ready architecture. The project serves as a technical centerpiece for a developer's resume, highlighting proficiency in scalable backend services, secure authentication, and interactive frontend experiences.

## Technical Stack

### Backend (server/)
- **Language & Framework:** C# with ASP.NET Core 9.0
- **Authentication:** Auth0, Microsoft Identity Web, JWT Bearer
- **Cloud Integration:** Azure Key Vault, Azure Identity
- **Database:** PostgreSQL with pgvector extension for vector search
- **AI Integration:** OpenAI SDK for generative and retrieval-augmented features
- **API Design:** RESTful endpoints, OpenAPI/Swagger documentation
- **Containerization:** Docker support for local and cloud deployment
- **Configuration:** Environment-based settings via `appsettings.json` and `appsettings.Development.json`

### Frontend (webapp/)
- **Language & Framework:** TypeScript, React, Vite
- **UI/UX:** Modular component architecture, custom theming with semantic color patterns, responsive design
- **PDF Handling:** Embedded PDF viewer and worker for resume display
- **Chat & RAG:** Interactive chat widget and Retrieval-Augmented Generation (RAG) client for AI-powered Q&A
- **Tooling:** ESLint, PostCSS, modern build pipeline

## Architecture

### Separation of Concerns
- **Backend:** Handles authentication, authorization, data access, and AI integrations. Controllers are organized for API endpoints and business logic separation.
- **Frontend:** Focuses on user experience, dynamic content rendering, and secure API consumption. Components are grouped by feature (chat, layout, sections, UI).

### Security & Robustness
- **Authentication:** Uses industry-standard OAuth2/OIDC flows with Auth0 and Microsoft Identity Web.
- **User Management:** Auth0 Management API for complete user profile persistence and CRUD operations.
- **Secrets Management:** Azure Key Vault integration for secure secret storage.
- **API Security:** JWT Bearer token validation and custom scope requirements.

### Scalability & Maintainability
- **Containerization:** Dockerfile for backend enables easy deployment to cloud or local environments.
- **Configurable:** Environment-based configuration files for flexible deployment.
- **Modular Codebase:** Clear separation between backend and frontend, with reusable components and services.

### Advanced Features
- **Vector Search:** pgvector extension in PostgreSQL enables semantic search and AI-powered features.
- **OpenAI Integration:** Enables generative AI and RAG workflows for enhanced user interaction.
- **PDF Worker:** Efficient client-side PDF rendering for resume and document display.

## Learning Outcomes & Technical Progression
- **Cloud-Native Development:** Experience with Azure services, containerization, and secure cloud deployment.
- **Modern Web Engineering:** Mastery of React, TypeScript, Vite, and advanced frontend tooling.
- **AI & Data Engineering:** Integration of OpenAI and vector search for intelligent features.
- **Security Best Practices:** Implementation of robust authentication, authorization, and secret management.
- **Scalable Architecture:** Design patterns for maintainable, extensible, and production-ready applications.

## Summary
PortfolioApp exemplifies a comprehensive, production-grade application that leverages modern cloud, AI, and web technologies. It demonstrates the developer's ability to architect, implement, and deploy secure, scalable, and interactive solutions, making it an ideal showcase for technical interviews and career advancement.
