# AWS Architecture Cost & Audit, Part 1: The Minimal Mental Model

> Part 1 of 4. This part gives you just enough to follow the rest of the series. No deep tooling yet.

## TL;DR

- An AWS architecture audit compares an existing environment against a fixed yardstick and produces **rated findings and a fix list**.
- The yardstick is the **six pillars** of the AWS Well-Architected Framework.
- Cost is only one pillar. The biggest savings often come from fixes found while checking security and reliability.
- The output is a short report, not a pile of console screenshots.
- Know the boundaries first: the shared responsibility model, service SLAs, and local legal and compliance rules decide what you can and should check.

## 1. What "audit" means here

AWS itself describes a Well-Architected review as a **constructive review**, not a formal audit. A formal audit may also need independent evidence, regulatory controls and formal risk reporting.

| | Architecture review | Formal audit |
|---|---|---|
| Goal | Find improvements | Prove compliance |
| Evidence | Console, CLI, documents | Independent, documented |
| Output | Findings and roadmap | Audit report against set controls |

This series covers the first one: a practical review that ends in a prioritized fix list.

## 2. The yardstick: six pillars

| Pillar | One question to ask |
|---|---|
| Operational excellence | Can we deploy, monitor and recover without guesswork? |
| Security | Who can do what, and is data protected? |
| Reliability | What happens when one component or one AZ fails? |
| Performance efficiency | Is each resource the right type and size for its job? |
| Cost optimization | Are we paying only for what we use? |
| Sustainability | Are we avoiding wasted resources? |

Reference: <https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html>

## 3. Boundaries: who is responsible for what

**Shared responsibility.** AWS is responsible for security *of* the cloud (facilities, hardware, core services). You are responsible for security *in* the cloud (IAM, data, configuration, network rules). The split depends on the service: more is yours with EC2, less with a managed service such as Lambda or S3. An audit checks your side of the line.

Reference: <https://aws.amazon.com/compliance/shared-responsibility-model/>

**Reliability, availability and SLA are three different things.**

| Term | Meaning |
|---|---|
| Reliability | The workload does what it should and recovers from failure |
| Availability | The share of time it is usable, a measured number |
| SLA | A contractual commitment per AWS service. The remedy is service credits, not a guarantee of uptime |

| Availability target | Downtime per 30 days (approx.) |
|---|---|
| 99.9% | 43 minutes |
| 99.99% | 4.3 minutes |
| 99.999% | 26 seconds |

An AWS service SLA does not make your workload that available. Your design (Multi-AZ, backups, failover) decides that. Check each service's SLA here: <https://aws.amazon.com/legal/service-level-agreements/>

**Legal and compliance: locale matters.**

- **Data location:** where is data stored and processed? The Tokyo and Osaka Regions are the options for keeping data in Japan.
- **Privacy law:** personal data falls under Japan's APPI (個人情報保護法), including transfers outside Japan. GDPR applies if you handle EU residents' data.
- **Sector rules:** FISC guidelines for financial services, ISMAP when serving government agencies.
- **Evidence:** AWS Artifact provides AWS's compliance reports and agreements.
- **Authorization:** get written approval and a defined scope from the account owner, use read-only access, and follow AWS's penetration testing policy for anything beyond a review.

This is a general overview, not legal advice. Confirm your obligations with qualified counsel.

## 4. Where the money usually leaks

1. Oversized or idle EC2 and RDS instances
2. Unattached EBS volumes and old snapshots
3. NAT Gateway data processing charges
4. S3 buckets with no lifecycle policy
5. Steady workloads with no Savings Plans or Reserved Instances

Most of these are cheap to find and cheap to fix. That is why a cost pass is a good first step.

## 5. The audit flow

| Step | What happens |
|---|---|
| 1. Scope | Which accounts, Regions and workloads, plus legal and compliance constraints |
| 2. Collect | Console, AWS CLI, Terraform / CloudFormation, diagrams |
| 3. Assess | Check against the six pillars |
| 4. Rate | Critical / High / Medium / Low |
| 5. Report | Finding, evidence, impact, recommended fix |
| 6. Verify | Confirm the fixes were actually applied |

## 6. What a finding looks like

| Finding | Severity | Recommendation |
|---|---|---|
| S3 bucket publicly accessible | Critical | Restrict public access |
| Workload runs in a single AZ | High | Evaluate Multi-AZ deployment |
| No CloudWatch alarms | High | Add monitoring and alerting |
| Overprovisioned EC2 | Medium | Right-size instances |
| Unused EBS volumes | Low | Remove unneeded resources |

Every finding needs four parts: **what, evidence, impact, fix**.

## 7. Try it: three read-only checks

These only read data. Use a role with read-only permissions (for example `ReadOnlyAccess` or `SecurityAudit`).

```bash
# 1. Is MFA enabled on the root account? (1 = yes, 0 = no)
aws iam get-account-summary --query 'SummaryMap.AccountMFAEnabled'

# 2. Is account-level S3 Block Public Access configured?
aws s3control get-public-access-block \
  --account-id "$(aws sts get-caller-identity --query Account --output text)"

# 3. Unattached EBS volumes (idle cost)
aws ec2 describe-volumes \
  --filters Name=status,Values=available \
  --query 'Volumes[].[VolumeId,Size,CreateTime]' --output table
```

Three commands, three pillars: security, security, cost.

## Next

Part 2 covers the governance blueprint: building cost and audit controls into the architecture. Parts 3 and 4 follow later in the series.

---

**X-Engineers** (MM Digital Engagement Inc.) designs and operates AWS and multicloud environments as fixed-scope deliverables and managed services.
Contact: <https://x-engineer.moses20608.click/?utm_source=qiita&utm_medium=blog&utm_campaign=blog#corporate-form-pane>
