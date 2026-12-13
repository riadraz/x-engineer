# AWSアーキテクチャのコストと監査 Part 2：ガバナンス設計の青写真

> 全4回のPart 2です。Part 1では全体像を整理しました。今回は、コストと監査の統制を最初からアーキテクチャに組み込む方法を紹介します。

## 要点

- 多くのチームは、アーキテクチャ、コスト、監査を別々のフェーズとして扱います。その結果、リソースの過剰確保と、慌ただしいコンプライアンス対応が起こります。
- 対策は3層です。**ガードレールつきのアカウント分離**、**タグ付けと予算管理されたコスト**、**継続的な監査証跡**です。
- AWSを取り巻く契約やサポートの選択肢も把握しておきます。アーキテクチャと同じくらい、コストとコンプライアンスに影響します。

## 1. アーキテクチャ：統制を前提に設計する

**AWS Organizations**と**AWS Control Tower**を使い、ワークロードをアカウントごとに分離します。

| アカウント | 用途 |
|---|---|
| 本番 | 稼働中のワークロード |
| 開発 | 構築とテスト。コスト上限をより厳しく設定 |
| セキュリティ / ログアーカイブ | ログと監査アクセスを集約。ワークロード担当チームから分離 |

**サービスコントロールポリシー（SCP）**はガードレールとして機能します。アカウントが持てる権限の上限を定めるもので、権限を付与するものではありません。代表例は、承認済みリージョン（東京、大阪）のみ許可すること、CloudTrailの無効化を拒否することです。

ビジネス目標との整合には、**AWS Cloud Adoption Framework（CAF）**を使います。6つの観点があり、ビジネス面がBusiness、People、Governance、技術面がPlatform、Security、Operationsです。

参考：<https://aws.amazon.com/cloud-adoption-framework/>

## 2. コスト：可視化とガードレール

1. すべてのリソースに、所有者、環境、ワークロードの**タグ**を付け、Billingでコスト配分タグとして有効化します。
2. AWS Cost Explorerで、アカウント別・タグ別の支出を**確認**します。
3. AWS Budgetsで、請求が確定する前に**アラート**を出します。
4. AWS Compute Optimizerで**適正サイズ化**し、その後Savings Plansでコミットします。

| 料金モデル | トレードオフ |
|---|---|
| オンデマンド | 柔軟性は最大、価格は最も高い |
| Savings Plans | 利用額のコミット（1年または3年）と引き換えに割引 |
| リザーブドインスタンス | 特定のインスタンス構成のコミットと引き換えに割引 |
| スポット | 割引率は最大だが、キャパシティが回収される場合がある |

利用額が大きく安定している場合は、**Enterprise Discount Program（EDP）**やプライベート料金契約といった個別契約もあります。複数年の利用額コミットと引き換えに、一律の割引を受ける仕組みです。条件はAWSのアカウントチームを通じて交渉します。

## 3. 監査：継続的な検証

| サービス | 答えられる問い |
|---|---|
| AWS CloudTrail | 誰が、いつ、何をしたか（APIアクティビティ） |
| AWS Config | 各リソースは今もルールに合っているか |
| AWS Artifact | AWS自身のコンプライアンスについて、AWSは何を証明できるか |

この3つを組み合わせると、手作業のスプレッドシートに頼らない、自動化された監査証跡になります。

## 4. 契約とコンプライアンスプログラム

| 文書 | 内容 |
|---|---|
| AWSカスタマーアグリーメント | 基本契約：請求、知的財産、責任 |
| サービス条件 | 特定のサービスに関する追加ルール |
| 利用規定（AUP） | 禁止行為（マルウェア、DDoS、スパムなど） |
| データ処理補遺（DPA） | AWSが利用者のために個人データをどう処理するか（GDPRなど） |

AWS Artifactでは、SOC 1/2/3、ISO 27001、PCI DSSなどのレポートに加え、HIPAA向けのBAAといったオンライン契約も入手できます。AWSのコンプライアンスプログラムにより、責任共有モデルのAWS側の統制を**継承**できます。ただし、利用者側の統制は自分で証明する必要があります。

以上は一般的な概要であり、法的助言ではありません。具体的な義務は、弁護士などの専門家に確認してください。

## 5. 重要度が上がったときのサポート

| プラン | 追加される内容 |
|---|---|
| Enterprise Support | 専任のテクニカルアカウントマネージャー（TAM）、TAM主導のWell-Architectedレビュー、重要イベント向けのAWS Countdown |
| Unified Operations | 大規模なローンチや移行に向けたインフラストラクチャイベント管理 |

AWSはサポートプランを最近見直しており、Enterprise On-Rampは2027年1月1日に終了します。検討する際は、最新のプラン内容を確認してください：<https://docs.aws.amazon.com/awssupport/latest/user/aws-support-plans.html>

## 6. 試してみる：読み取り専用の4つの確認

管理アカウント（または委任管理者）で、読み取り専用の権限を使って実行します。

```bash
# 1. SCPは存在するか
aws organizations list-policies --filter SERVICE_CONTROL_POLICY \
  --query 'Policies[].[Name,AwsManaged]' --output table

# 2. 組織全体・マルチリージョンのCloudTrailはあるか
aws cloudtrail describe-trails \
  --query 'trailList[].[Name,IsOrganizationTrail,IsMultiRegionTrail]' --output table

# 3. AWS Configは記録中か
aws configservice describe-configuration-recorder-status \
  --query 'ConfigurationRecordersStatus[].[name,recording]' --output table

# 4. 予算は設定されているか
aws budgets describe-budgets \
  --account-id "$(aws sts get-caller-identity --query Account --output text)" \
  --query 'Budgets[].[BudgetName,BudgetType]' --output table
```

4つのコマンドで、ガードレール、監査証跡、コンプライアンスルール、コストアラートという4つの不足を確認できます。

## まとめ

コストと監査の統制を最初のアーキテクチャに組み込んでおけば、後の工数を減らせます。インシデント、想定外の請求、監査の依頼が来てから後付けするほうが、はるかにコストがかかります。

## 次回予告

Part 3、Part 4は後日公開予定です。

---

**X-Engineers**（MM Digital Engagement Inc.）は、AWS・マルチクラウド環境の設計と運用を、成果物ベースの契約およびマネージドサービスとして提供しています。
お問い合わせ：<https://x-engineer.moses20608.click/?utm_source=qiita&utm_medium=blog&utm_campaign=blog#corporate-form-pane>
