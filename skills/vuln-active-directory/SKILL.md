---
name: vuln-active-directory
description: "Invoke this skill when the authorized engagement involves an Active Directory environment: credential-based escalation (Kerberoasting, AS-REP roasting, password spraying), delegation abuse, ADCS misconfiguration (ESC1-ESC8), ACL-based escalation and DCSync, and building attack paths from a foothold to domain dominance. Requires the program policy to explicitly cover the domain; run enumeration lab/scope-first."
---

# Active Directory Attack Paths

## Credential-based escalation

- **Kerberoasting**: request service tickets for SPN accounts, crack offline. Findings scale with password entropy actually used — measure it, do not guess it.
- **AS-REP roasting**: accounts without Kerberos pre-authentication.
- **Password spraying**: few guesses across many accounts to avoid lockout; ≤2 passwords per cycle, pause if lockout policy is unknown (see net-infra-pentest non-interactive guidance).

## Delegation abuse

- **Unconstrained delegation**: the host can impersonate any user who authenticates to it. Verify which privileged accounts authenticate there.
- **Constrained / resource-based constrained delegation**: impersonation to specific services; audit delegation attribute changes.

## ADCS (ESC1-ESC8)

Misconfigured templates let a low-privileged user enroll a certificate that authenticates as a privileged account. Enumerate template permissions, enrollment rights and CA web endpoints. A template finding needs: template name, the misconfigured flag(s), and a lab-issued certificate proving the chain.

## ACL and graph abuse

- **DCSync**: replication rights (`DS-Replication-Get-Changes`) allow hash extraction from the DC. Prove the right is held; never actually extract production krbtgt material into the archive — demonstrate with a non-privileged account's own hash or redact.
- **ACL-based escalation**: `GenericAll`-class write permissions enable takeover; enumerate effective rights from the compromised principal outward.

## Attack graph method

1. Start from the foothold principal (the fact the task already holds).
2. Enumerate one hop at a time; each new right/relationship is a fact for the asset graph.
3. Build paths to Tier-0 assets; report the **shortest confirmed path** end-to-end as the finding, with each hop replayable.
4. Rotate krbtgt twice is a remediation note after suspected compromise — not a test step.

## Authorization boundary

Domain-wide actions (spraying, enumeration at scale) amplify noise and lockout risk. Constrain rates through the egress governor, stay inside the declared CIDR/domain scope, and surface scope doubt via `sidequestion` before expanding.
