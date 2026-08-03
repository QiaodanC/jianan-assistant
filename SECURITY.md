# Security Policy

## Supported use

This repository is a public user-testing prototype. It is not approved for identifiable client data, clinical decisions, institutional case management, or emergency response.

## Reporting a vulnerability

Do not include API keys, passwords, real client information, interview transcripts, medical records, addresses, phone numbers, or other sensitive data in a public GitHub issue.

If you discover a security or privacy issue, contact the repository owner privately. Until a private reporting channel is published, provide only a non-sensitive summary in an issue and ask the owner for a secure follow-up channel.

## Secrets

- Keep `DEEPSEEK_API_KEY` in local or hosted environment variables.
- Never commit `.env` files.
- Rotate a key immediately if it is exposed.
