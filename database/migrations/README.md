# Database migrations

No application database schema has been created yet.

Before adding migrations:
1. Confirm the application data fields and lawful purpose for each field.
2. Define application, review, decision, document, membership and audit entities.
3. Define retention, deletion, access and audit requirements.
4. Review the design for privacy, security and operational needs.
5. Use versioned SQL migrations and test both fresh installation and upgrade paths.

This project must use a database dedicated to Thrifty Property Funding. Do not connect it to or reuse the Thrifty ROSCA database.
