# AWS Architecture Cost & Audit, Part 2: The Governance Blueprint

> Part 2 of 4. Part 1 gave the mental model. This part shows how to build cost and audit controls into the architecture from day one.

## TL;DR

- Most teams treat architecture, cost and audit as three separate phases. The result is over-provisioned resources and a painful compliance scramble.
- Fix it with three layers: **separate accounts with guardrails**, **tagged and budgeted spend**, and **continuous audit evidence**.
- Know the contracts and support options around AWS too. They shape cost and compliance as much as the architecture does.

## 1. Architecture: design for control

Use **AWS Organizations** and **AWS Control Tower** to split workloads into separate accounts.

| Account | Purpose |
|---|---|
| Production | Live workloads |
| Development | Build and test, with tighter cost limits |
| Security / Log archive | Central logs and audit access, isolated from workload teams |

**Service Control Policies (SCPs)** act as guardrails. They set the maximum permissions an account can ever have; they do not grant any. Typical examples: allow only approved Regions (Tokyo, Osaka), and deny turning off CloudTrail.

To align this with the business, use the **AWS Cloud Adoption Framework (CAF)**. It has six perspectives: Business, People, Governance (business side) and Platform, Security, Operations (technical side).

Reference: <https://aws.amazon.com/cloud-adoption-framework/>

## 2. Cost: visibility and guardrails

1. **Tag** every resource by owner, environment and workload, and activate the tags as cost allocation tags in Billing.
2. **See** spend per account and tag in AWS Cost Explorer.
3. **Alert** with AWS Budgets before the bill arrives.
4. **Right-size** with AWS Compute Optimizer, then commit with Savings Plans.

| Pricing model | Trade-off |
|---|---|
| On-Demand | Full flexibility, highest price |
| Savings Plans | Lower price for a spend commitment (1 or 3 years) |
| Reserved Instances | Lower price for a specific instance commitment |
| Spot | Deepest discount, but capacity can be reclaimed |

For high, stable spend, AWS also offers custom contracts such as the **Enterprise Discount Program (EDP)** or Private Pricing Agreements: a flat discount in exchange for a multi-year spend commitment. Terms are negotiated through your AWS account team.

## 3. Audit: continuous verification

| Service | Question it answers |
|---|---|
| AWS CloudTrail | Who did what, and when? (API activity) |
| AWS Config | Does each resource still match our rules? |
| AWS Artifact | What can AWS prove about its own compliance? |

Together they give an automated audit trail instead of manual spreadsheets.

## 4. Agreements and compliance programs

| Document | What it covers |
|---|---|
| AWS Customer Agreement | Baseline contract: billing, intellectual property, liability |
| Service Terms | Extra rules for specific services |
| Acceptable Use Policy | Prohibited activities (malware, DDoS, spam) |
| Data Processing Addendum | How AWS processes personal data for you, for example under GDPR |

AWS Artifact provides AWS's SOC 1/2/3, ISO 27001 and PCI DSS reports, plus online agreements such as the BAA for HIPAA. AWS compliance programs let you **inherit** controls for AWS's side of the shared responsibility model. You still have to prove your own side.

This is a general overview, not legal advice. Confirm obligations with qualified counsel.

## 5. Support when the stakes rise

| Plan | What it adds |
|---|---|
| Enterprise Support | A designated Technical Account Manager (TAM), TAM-led Well-Architected reviews, AWS Countdown for critical events |
| Unified Operations | Infrastructure event management for major launches and migrations |

AWS changed its support plans recently, and Enterprise On-Ramp ends on January 1, 2027. Check the current plans before deciding: <https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html>

## 6. Try it: four read-only checks

Run these in the management account (or a delegated admin) with read-only permissions.

```bash
# 1. Do any SCPs exist?
aws organizations list-policies --filter SERVICE_CONTROL_POLICY \
  --query 'Policies[].[Name,AwsManaged]' --output table

# 2. Is there an organization-wide, multi-Region CloudTrail?
aws cloudtrail describe-trails \
  --query 'trailList[].[Name,IsOrganizationTrail,IsMultiRegionTrail]' --output table

# 3. Is AWS Config recording?
aws configservice describe-configuration-recorder-status \
  --query 'ConfigurationRecordersStatus[].[name,recording]' --output table

# 4. Are budgets defined?
aws budgets describe-budgets \
  --account-id "$(aws sts get-caller-identity --query Account --output text)" \
  --query 'Budgets[].[BudgetName,BudgetType]' --output table
```

Four commands, four governance gaps to look for: guardrails, audit trail, compliance rules, cost alerts.

## Takeaway

Baking cost and audit controls into the first architecture saves engineering hours later. Retrofitting them after an incident, a surprise bill or an audit request costs far more.

## Next

Parts 3 and 4 follow later in the series.

---

**X-Engineers** (MM Digital Engagement Inc.) designs and operates AWS and multicloud environments as fixed-scope deliverables and managed services.
Contact: <https://x-engineer.moses20608.click/?utm_source=qiita&utm_medium=blog&utm_campaign=blog#corporate-form-pane>
