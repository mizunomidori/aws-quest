// Cloud Practitioner クエスト 学習コンテンツ（オリジナルシナリオ）
// ドメイン: concept=クラウドの概念 / security=セキュリティとコンプライアンス /
//           tech=クラウド技術とサービス / billing=請求・料金・サポート
const DOMAINS = {
  concept:  { label: "クラウドの概念", weight: 24, icon: "mdi-cloud-outline" },
  security: { label: "セキュリティとコンプライアンス", weight: 30, icon: "mdi-shield-check-outline" },
  tech:     { label: "クラウド技術とサービス", weight: 34, icon: "mdi-cog-outline" },
  billing:  { label: "請求・料金・サポート", weight: 12, icon: "mdi-cash-multiple" },
};

// slots: 構成図スロット（answer が正解サービス、hint は不足要件のヒント）
// cards: 配置できるサービスカード（正解＋ダミー）
const QUESTS = [
{ id:"q1", domain:"concept", title:"パン屋さんのホームページ公開", client:"島のパン屋さん",
  story:"お店のホームページを公開したいんだ。サーバー管理はしたくないし、島の外のお客さんにも速く見せたい。名前（ドメイン）から辿れるようにしてね。",
  slots:[
    {label:"名前解決（DNS）", answer:"Amazon Route 53", hint:"ドメイン名を住所に変換する役割がまだ無いよ"},
    {label:"コンテンツ配信（CDN）", answer:"Amazon CloudFront", hint:"遠くのお客さんへ速く届ける仕組みが不足しているよ"},
    {label:"静的ファイルの保管", answer:"Amazon S3", hint:"HTMLや画像を置く場所が決まっていないよ"}],
  cards:["Amazon Route 53","Amazon CloudFront","Amazon S3","Amazon EC2","Amazon RDS"],
  learn:"静的サイトは S3 に置き、CloudFront で世界中のエッジから配信し、Route 53 でドメインを向けるのが定番。サーバー管理が不要で、アクセスが増えても自動でスケールする。",
  quiz:[
    {q:"静的Webサイトをサーバー管理なしで公開する構成として適切なのは？", choices:["EC2にWebサーバーを構築する","S3＋CloudFrontで配信する","RDSにHTMLを保存する","EBSにファイルを置いて公開する"], answer:1, explain:"S3の静的ホスティング＋CloudFront配信が定番。EC2は管理が必要で、RDSやEBSはWeb公開用ではない。"},
    {q:"CloudFrontがコンテンツを配信する場所を何と呼ぶ？", choices:["リージョン","アベイラビリティーゾーン","エッジロケーション","VPC"], answer:2, explain:"CloudFrontは世界中のエッジロケーションからキャッシュを配信し、レイテンシーを下げる。"}]},

{ id:"q2", domain:"concept", title:"お祭りの日だけ大混雑", client:"島の宿屋さん",
  story:"普段は静かなんだけど、お祭りの日だけ予約サイトに人が殺到するんだ。普段は小さく、混むときだけ増やせるようにしたい。",
  slots:[
    {label:"負荷分散", answer:"Elastic Load Balancing", hint:"アクセスを複数のサーバーへ振り分ける役割が無いよ"},
    {label:"台数の自動増減", answer:"Amazon EC2 Auto Scaling", hint:"混雑に合わせて自動で増減する仕組みが不足しているよ"},
    {label:"状態の監視", answer:"Amazon CloudWatch", hint:"増減の判断材料になるメトリクスを集める場所が無いよ"}],
  cards:["Elastic Load Balancing","Amazon EC2 Auto Scaling","Amazon CloudWatch","Amazon S3 Glacier","AWS Snowball"],
  learn:"クラウドの利点は「必要なときに必要なだけ」。ELBで分散し、Auto Scalingで台数を需要に追従させ、CloudWatchのメトリクスで判断する。使わない時間は払わない。",
  quiz:[
    {q:"需要の変動に合わせて自動でリソースを増減させるクラウドの特性は？", choices:["弾力性（Elasticity）","冗長化","暗号化","マルチテナンシー"], answer:0, explain:"弾力性は需要に応じて自動でスケールイン/アウトできる性質。"},
    {q:"従量課金モデルの説明として正しいのは？", choices:["使った分だけ支払う","年間固定料金のみ","初期費用が大きい","使わなくても同額かかる"], answer:0, explain:"AWSは基本的に使った分だけ支払う従量課金。固定費を変動費に変えられる。"}]},

{ id:"q3", domain:"concept", title:"島の役場の引っ越し", client:"島の役場",
  story:"役場のシステムをクラウドへ引っ越したい。データベースの移行と、回線では送りきれない大量の記録映像の移送、それに移行全体の進捗管理が必要だ。",
  slots:[
    {label:"データベース移行", answer:"AWS Database Migration Service", hint:"稼働中のDBを止めずに移す道具が不足しているよ"},
    {label:"大量データの物理移送", answer:"AWS Snowball", hint:"回線が細いときの物理デバイス輸送が無いよ"},
    {label:"移行の進捗管理", answer:"AWS Migration Hub", hint:"移行全体を一か所で追跡する場所が無いよ"}],
  cards:["AWS Database Migration Service","AWS Snowball","AWS Migration Hub","Amazon Polly","AWS WAF"],
  learn:"移行は道具の使い分け。DBはDMSで継続レプリケーション、大量データはSnowballで物理輸送、全体像はMigration Hubで追跡する。",
  quiz:[
    {q:"稼働中のデータベースをダウンタイム最小で移行するサービスは？", choices:["AWS DMS","Amazon S3","AWS Lambda","Amazon Route 53"], answer:0, explain:"DMSは移行元から移行先へ継続的にレプリケーションできる。"},
    {q:"回線帯域が不足し、数十TBのデータを物理デバイスで送るサービスは？", choices:["AWS Direct Connect","AWS Snowball","Amazon CloudFront","AWS VPN"], answer:1, explain:"Snowballは物理デバイスにデータを入れて輸送する。Direct Connectは専用線接続。"}]},

{ id:"q4", domain:"security", title:"港の倉庫の鍵管理", client:"港の倉庫番",
  story:"誰がどの倉庫に入れるかを管理したい。それと、誰がいつ何をしたかの記録と、不審な動きの検知もお願い。",
  slots:[
    {label:"アクセス権限の管理", answer:"AWS IAM", hint:"誰が何をしてよいかを決める仕組みが無いよ"},
    {label:"API操作の記録", answer:"AWS CloudTrail", hint:"「誰がいつ何をしたか」の証跡が残らないよ"},
    {label:"脅威の検知", answer:"Amazon GuardDuty", hint:"不審な動きを自動で見つける見張りが不足しているよ"}],
  cards:["AWS IAM","AWS CloudTrail","Amazon GuardDuty","Amazon SQS","Amazon ElastiCache"],
  learn:"セキュリティの基本三点セット。IAMで権限を絞り、CloudTrailで操作を記録し、GuardDutyで脅威を検知する。責任共有モデルでは、クラウド「の中」のセキュリティは利用者の責任。",
  quiz:[
    {q:"責任共有モデルで、利用者が責任を持つのはどれ？", choices:["データセンターの物理セキュリティ","IAMユーザーやデータの保護","ハイパーバイザーの保守","ネットワーク機器の交換"], answer:1, explain:"AWSはクラウド自体のセキュリティ、利用者はクラウド内のデータ・権限設定に責任を持つ。"},
    {q:"AWSアカウント内のAPI呼び出しを記録し、監査に使うサービスは？", choices:["Amazon CloudWatch","AWS CloudTrail","Amazon Inspector","AWS Config"], answer:1, explain:"CloudTrailはAPI操作の証跡。CloudWatchはメトリクスとログの監視。"}]},

{ id:"q5", domain:"security", title:"島の銀行の金庫番", client:"島の銀行",
  story:"お客さんの情報を守りたい。暗号化の鍵管理、Webサイトの証明書、悪意あるアクセスの遮断を頼むよ。",
  slots:[
    {label:"暗号化キーの管理", answer:"AWS KMS", hint:"データを暗号化する鍵の管理場所が無いよ"},
    {label:"TLS証明書の発行・更新", answer:"AWS Certificate Manager", hint:"HTTPS化に必要な証明書の管理が不足しているよ"},
    {label:"Web攻撃の遮断", answer:"AWS WAF", hint:"SQLインジェクション等の攻撃を止める壁が無いよ"}],
  cards:["AWS KMS","AWS Certificate Manager","AWS WAF","Amazon DynamoDB","AWS Step Functions"],
  learn:"KMSで鍵を管理して保存データを暗号化し、ACMで証明書を自動更新し、WAFでWeb攻撃を遮断する。転送中と保存時の両方の暗号化が基本。",
  quiz:[
    {q:"保存データの暗号化に使う鍵を管理するサービスは？", choices:["AWS KMS","AWS WAF","Amazon Route 53","AWS Shield"], answer:0, explain:"KMSは暗号化キーの作成・管理・利用監査を行う。"},
    {q:"DDoS攻撃から保護するサービスは？", choices:["AWS Shield","AWS Config","Amazon Macie","AWS Artifact"], answer:0, explain:"ShieldはDDoS対策。WAFはアプリ層の攻撃対策で役割が違う。"}]},

{ id:"q6", domain:"security", title:"秘密のレシピを守れ", client:"島のレストラン",
  story:"アプリが使うDBパスワードやAPIキーを、コードに直接書かずに安全に渡したい。自動でローテーションもできると嬉しい。",
  slots:[
    {label:"シークレットの保管と自動ローテーション", answer:"AWS Secrets Manager", hint:"パスワードを安全に保管し定期更新する場所が無いよ"},
    {label:"アプリへの一時的な権限付与", answer:"IAMロール", hint:"アクセスキーを埋め込まずに権限を渡す方法が不足しているよ"},
    {label:"個人情報の検出", answer:"Amazon Macie", hint:"S3の中の個人情報を見つける仕組みが無いよ"}],
  cards:["AWS Secrets Manager","IAMロール","Amazon Macie","Amazon SNS","AWS Glue"],
  learn:"シークレットはSecrets Manager、アプリの権限はIAMロールで一時クレデンシャル。アクセスキーの埋め込みは避ける。MacieはS3内の機密データを検出する。",
  quiz:[
    {q:"EC2上のアプリにAWS APIの権限を安全に渡す方法は？", choices:["アクセスキーをコードに書く","IAMロールを割り当てる","ルートユーザーのキーを使う","パスワードを共有する"], answer:1, explain:"IAMロールなら一時クレデンシャルが自動で渡り、キー漏洩のリスクが下がる。"},
    {q:"ルートユーザーの扱いとして正しいのは？", choices:["日常運用に使う","MFAを有効化し、日常は使わない","全員で共有する","アクセスキーを発行して配る"], answer:1, explain:"ルートユーザーはMFA必須、日常操作はIAMユーザー/ロールで行う。"}]},

{ id:"q7", domain:"security", title:"島全体のルール統制", client:"島の議会",
  story:"部署ごとにAWSアカウントが増えてきた。まとめて管理して、請求も一本化したい。設定がルール通りかの確認と、監査レポートの入手も必要だ。",
  slots:[
    {label:"複数アカウントの一元管理", answer:"AWS Organizations", hint:"アカウント群を束ねる仕組みが無いよ"},
    {label:"リソース設定の追跡・評価", answer:"AWS Config", hint:"設定変更の履歴とルール適合チェックが不足しているよ"},
    {label:"コンプライアンスレポートの入手", answer:"AWS Artifact", hint:"監査報告書をダウンロードする場所が無いよ"}],
  cards:["AWS Organizations","AWS Config","AWS Artifact","Amazon Kinesis","AWS Batch"],
  learn:"Organizationsでアカウントを束ねて一括請求とポリシー統制、Configで設定変更を追跡、Artifactで監査レポートを入手する。",
  quiz:[
    {q:"複数AWSアカウントの請求を一本化できる仕組みは？", choices:["AWS Organizationsの一括請求","IAMグループ","S3バケットポリシー","VPCピアリング"], answer:0, explain:"Organizationsの一括請求（Consolidated Billing）でまとめて支払える。"},
    {q:"リソースの設定変更履歴を記録し、ルール適合を評価するサービスは？", choices:["AWS Config","AWS CloudTrail","Amazon GuardDuty","AWS Trusted Advisor"], answer:0, explain:"Configは設定の状態と変更を追跡する。CloudTrailはAPI操作の記録。"}]},

{ id:"q8", domain:"tech", title:"島のECサイト三層構成", client:"島の商店街",
  story:"ネットショップを作りたい。Webサーバーは複数台で受けて、注文データはリレーショナルDBに保存したい。",
  slots:[
    {label:"リクエストの振り分け", answer:"Application Load Balancer", hint:"複数台へHTTPリクエストを分散する入口が無いよ"},
    {label:"アプリケーション実行", answer:"Amazon EC2", hint:"アプリを動かすサーバーが決まっていないよ"},
    {label:"注文データの保存（RDB）", answer:"Amazon RDS", hint:"表形式の注文データを保存するDBが不足しているよ"}],
  cards:["Application Load Balancer","Amazon EC2","Amazon RDS","Amazon S3 Glacier","AWS Snowball"],
  learn:"ALB→EC2→RDSの三層構成が基本形。RDSはマネージドRDBで、バックアップやパッチ適用をAWSが担う。",
  quiz:[
    {q:"マネージドなリレーショナルデータベースサービスは？", choices:["Amazon DynamoDB","Amazon RDS","Amazon ElastiCache","Amazon Redshift"], answer:1, explain:"RDSはMySQLやPostgreSQL等のRDB。DynamoDBはNoSQL、Redshiftは分析用DWH。"},
    {q:"HTTPリクエストをパスベースで振り分けられるロードバランサーは？", choices:["Network Load Balancer","Application Load Balancer","Classic Load Balancer","Gateway Load Balancer"], answer:1, explain:"ALBはL7でパスやホスト名によるルーティングができる。"}]},

{ id:"q9", domain:"tech", title:"サーバーなしで予約API", client:"島の美容室",
  story:"予約APIを作りたいけど、サーバー管理はしたくない。アクセスが無い時間は料金も払いたくないな。",
  slots:[
    {label:"APIの入口", answer:"Amazon API Gateway", hint:"APIを受け付けて認証や制限をかける入口が無いよ"},
    {label:"コードの実行（サーバーレス）", answer:"AWS Lambda", hint:"イベントでコードを実行する仕組みが不足しているよ"},
    {label:"予約データの保存（NoSQL）", answer:"Amazon DynamoDB", hint:"高速なキー検索で予約を引けるDBが無いよ"}],
  cards:["Amazon API Gateway","AWS Lambda","Amazon DynamoDB","Amazon EC2","Amazon EBS"],
  learn:"API Gateway＋Lambda＋DynamoDBはサーバーレスの定番。使った分だけの課金で、スケールも自動。",
  quiz:[
    {q:"Lambdaの課金方式として正しいのは？", choices:["月額固定","実行時間とリクエスト数に応じた従量課金","インスタンス台数で課金","無料"], answer:1, explain:"Lambdaはリクエスト数と実行時間で課金され、アイドル時はほぼかからない。"},
    {q:"サーバーレスでミリ秒単位の応答が得意なNoSQLデータベースは？", choices:["Amazon RDS","Amazon DynamoDB","Amazon Aurora","Amazon Neptune"], answer:1, explain:"DynamoDBはフルマネージドNoSQLで高速なキーアクセスが得意。"}]},

{ id:"q10", domain:"tech", title:"ストレージの使い分け", client:"島の写真館",
  story:"写真の原本を長く保管したい。サーバーのディスクも必要だし、複数サーバーから共有できるファイル置き場も欲しい。",
  slots:[
    {label:"写真原本のオブジェクト保管", answer:"Amazon S3", hint:"大量のファイルを安く長く置く場所が無いよ"},
    {label:"サーバーのブロックディスク", answer:"Amazon EBS", hint:"EC2に付けるディスクが不足しているよ"},
    {label:"複数サーバーで共有するファイルシステム", answer:"Amazon EFS", hint:"みんなで同じファイルを触る置き場が無いよ"}],
  cards:["Amazon S3","Amazon EBS","Amazon EFS","Amazon SQS","AWS Lambda"],
  learn:"オブジェクトはS3、EC2のディスクはEBS、共有ファイルはEFS。S3のストレージクラスでアーカイブ費用も下げられる。",
  quiz:[
    {q:"めったにアクセスしないデータの長期アーカイブに適したS3クラスは？", choices:["S3 Standard","S3 Glacier Deep Archive","S3 One Zone-IA","S3 Intelligent-Tiering"], answer:1, explain:"Glacier Deep Archiveは最安のアーカイブ向け。取り出しに時間がかかる。"},
    {q:"EBSボリュームの説明として正しいのは？", choices:["複数EC2で常時共有できる","EC2にアタッチするブロックストレージ","オブジェクトストレージである","リージョンをまたいで自動複製される"], answer:1, explain:"EBSは単一AZ内のブロックストレージで、基本は1台のEC2にアタッチする。"}]},

{ id:"q11", domain:"tech", title:"注文の行列をさばけ", client:"島の宅配便",
  story:"注文が一気に来ても落としたくない。処理は後ろで順番にさばいて、完了したらお客さんへ通知したい。注文イベントを他の仕組みにも流したい。",
  slots:[
    {label:"注文の待ち行列（キュー）", answer:"Amazon SQS", hint:"注文を溜めて順に処理する緩衝材が無いよ"},
    {label:"完了通知の配信", answer:"Amazon SNS", hint:"複数の宛先へ一斉に知らせる仕組みが不足しているよ"},
    {label:"イベントのルーティング", answer:"Amazon EventBridge", hint:"イベントを条件で振り分けるバスが無いよ"}],
  cards:["Amazon SQS","Amazon SNS","Amazon EventBridge","Amazon RDS","AWS WAF"],
  learn:"SQSで疎結合にしてピークを吸収、SNSで通知をファンアウト、EventBridgeでイベントを振り分ける。システム同士を直接つながないのがコツ。",
  quiz:[
    {q:"プロデューサーとコンシューマーを疎結合にするキューサービスは？", choices:["Amazon SNS","Amazon SQS","Amazon Route 53","AWS Direct Connect"], answer:1, explain:"SQSはメッセージを溜めて非同期に処理させる。SNSはプッシュ型の通知配信。"},
    {q:"1つのメッセージを複数の購読者へ同時に届けるサービスは？", choices:["Amazon SQS","Amazon SNS","Amazon EFS","AWS Batch"], answer:1, explain:"SNSのトピックに購読者がぶら下がり、ファンアウトできる。"}]},

{ id:"q12", domain:"tech", title:"データベースの使い分け", client:"島の図書館",
  story:"蔵書の貸出記録は表で管理したい。検索結果は速く返したいし、分析用の大きな集計も回したい。",
  slots:[
    {label:"貸出記録（RDB）", answer:"Amazon Aurora", hint:"MySQL/PostgreSQL互換で高可用なRDBが不足しているよ"},
    {label:"検索結果のキャッシュ", answer:"Amazon ElastiCache", hint:"よく引く結果をメモリに置く仕組みが無いよ"},
    {label:"分析用データウェアハウス", answer:"Amazon Redshift", hint:"大量データの集計に特化した置き場が無いよ"}],
  cards:["Amazon Aurora","Amazon ElastiCache","Amazon Redshift","Amazon S3","AWS IAM"],
  learn:"トランザクションはAurora/RDS、キャッシュはElastiCache、分析はRedshift。用途でDBを選ぶのが試験でも実務でも大事。",
  quiz:[
    {q:"データウェアハウスとして分析クエリに特化したサービスは？", choices:["Amazon Redshift","Amazon DynamoDB","Amazon ElastiCache","Amazon Aurora"], answer:0, explain:"Redshiftは列指向のDWHで大規模集計が得意。"},
    {q:"DBの負荷を下げ、読み取りを高速化するインメモリキャッシュは？", choices:["Amazon ElastiCache","Amazon EBS","AWS Backup","Amazon VPC"], answer:0, explain:"ElastiCacheはRedis/Memcached互換のマネージドキャッシュ。"}]},

{ id:"q13", domain:"billing", title:"請求の見張り番", client:"島の会計さん",
  story:"AWSの請求が想定を超えたらすぐ知りたい。何にいくら使ったかの分析と、導入前の見積もりもしたい。",
  slots:[
    {label:"予算超過のアラート", answer:"AWS Budgets", hint:"予算を超えそうなときに知らせる仕組みが無いよ"},
    {label:"コストの可視化・分析", answer:"AWS Cost Explorer", hint:"サービス別の費用推移を見る場所が不足しているよ"},
    {label:"導入前の料金見積もり", answer:"AWS Pricing Calculator", hint:"構成案の月額を事前に試算する道具が無いよ"}],
  cards:["AWS Budgets","AWS Cost Explorer","AWS Pricing Calculator","Amazon CloudFront","AWS Lambda"],
  learn:"Budgetsで見張り、Cost Explorerで分析、Pricing Calculatorで見積もり。請求アラームはCloudWatchでも作れる。",
  quiz:[
    {q:"予算を設定し、超過しそうなときに通知するサービスは？", choices:["AWS Budgets","AWS Trusted Advisor","Amazon Inspector","AWS Config"], answer:0, explain:"Budgetsはコストや使用量の予算とアラートを設定できる。"},
    {q:"コスト削減の推奨事項も提示してくれるサービスは？", choices:["AWS Trusted Advisor","AWS Artifact","Amazon Macie","AWS Shield"], answer:0, explain:"Trusted Advisorはコスト最適化、セキュリティ、パフォーマンス等の推奨を出す。"}]},

{ id:"q14", domain:"billing", title:"賢い買い方", client:"島の工場長",
  story:"常時動くサーバーは割引で買いたい。中断されても平気なバッチ処理は安く回したい。困ったときのサポートも厚くしたい。",
  slots:[
    {label:"定常利用の割引（柔軟）", answer:"Savings Plans", hint:"一定額の利用を約束して割引を受ける仕組みが無いよ"},
    {label:"中断OKな激安コンピュート", answer:"EC2 Spot Instances", hint:"余剰キャパシティを安く使う選択肢が不足しているよ"},
    {label:"24時間対応のサポート", answer:"Businessサポートプラン", hint:"夜中でも電話できるサポートの契約が無いよ"}],
  cards:["Savings Plans","EC2 Spot Instances","Businessサポートプラン","Amazon S3","AWS WAF"],
  learn:"定常利用はSavings Plans/リザーブド、中断可能な処理はSpot。サポートはBasic、Developer、Business、Enterpriseの順に手厚くなる。",
  quiz:[
    {q:"中断される可能性がある代わりに大幅に安いEC2の購入方式は？", choices:["オンデマンド","Spot Instances","リザーブドインスタンス","Dedicated Hosts"], answer:1, explain:"Spotは余剰キャパシティを使うため安いが、中断されうる。"},
    {q:"24時間365日の電話サポートが受けられる最低のプランは？", choices:["Basic","Developer","Business","無料プラン"], answer:2, explain:"Business以上で24時間の電話・チャットサポートが使える。"}]},
];

// 構成図クエスト: slots穴埋め → flow（リクエストの旅）→ incident（障害イベント）→ reading解説 → quiz
const DIAGRAM_STAGES = [
{ id:"d1", title:"静的サイト公開", saa:false, priority:"コストと手軽さ",
  story:"会社の紹介サイトをHTTPSで公開する。サーバーは持ちたくない。",
  slots:[
    {label:"DNS", answer:"Amazon Route 53", hint:"ドメイン名の解決先が無い"},
    {label:"CDN＋HTTPS終端", answer:"Amazon CloudFront", hint:"配信と証明書の置き場所が不足"},
    {label:"オリジン（静的ファイル）", answer:"Amazon S3", hint:"ファイルの置き場が無い"}],
  cards:["Amazon Route 53","Amazon CloudFront","Amazon S3","Amazon EC2","Amazon RDS"],
  flow:["利用者","Amazon Route 53","Amazon CloudFront","Amazon S3"],
  incident:{q:"サイトが表示されず、証明書エラーが出る。まず確認すべきは？", choices:["S3のストレージクラス","ACM証明書の有効期限とCloudFrontへの設定","EC2の台数","RDSのバックアップ"], answer:1, explain:"HTTPSエラーは証明書まわり。ACMで発行しCloudFrontに設定されているか確認する。"},
  reading:{flow:"利用者→Route 53で名前解決→最寄りのCloudFrontエッジ→キャッシュが無ければS3オリジンへ", failure:"S3単体でも公開できるが、HTTPSのカスタムドメインや高速配信はCloudFrontが担う", cost:"転送量とリクエスト数で課金。サーバー常時稼働費が無い分、安く済む"},
  quiz:[
    {q:"S3＋CloudFront構成でHTTPS証明書を管理するサービスは？", choices:["AWS KMS","AWS Certificate Manager","AWS WAF","Amazon Route 53"], answer:1, explain:"ACMで証明書を発行しCloudFrontに設定する。"},
    {q:"CloudFrontのキャッシュにより得られる効果は？", choices:["オリジンの負荷軽減と低レイテンシー","DBの高速化","暗号化の自動化","請求の固定化"], answer:0, explain:"エッジでキャッシュすることでオリジンへのアクセスが減り、応答も速くなる。"}]},

{ id:"d2", title:"Web三層構成", saa:true, priority:"可用性とセキュリティ",
  story:"会員制Webアプリ。アプリはコンテナで動かし、DBは外から直接触れない場所に置く。",
  slots:[
    {label:"入口（public subnet）", answer:"Application Load Balancer", hint:"外部リクエストの受け口が無い"},
    {label:"アプリ実行（private subnet）", answer:"ECS on Fargate", hint:"コンテナの実行環境が不足"},
    {label:"DB（isolated subnet）", answer:"Amazon Aurora", hint:"データの保存先が無い"}],
  cards:["Application Load Balancer","ECS on Fargate","Amazon Aurora","Amazon S3","AWS Lambda"],
  flow:["利用者","Application Load Balancer","ECS on Fargate","Amazon Aurora"],
  incident:{q:"アプリからDBに接続できない。構成図でまず疑うのは？", choices:["CloudFrontのキャッシュ","セキュリティグループでDBポートが許可されていない","Route 53のTTL","S3のバージョニング"], answer:1, explain:"private/isolated配置ではセキュリティグループの許可が接続可否を決める。"},
  reading:{flow:"利用者→ALB（public）→Fargateタスク（private）→Aurora（isolated）", failure:"DBをisolated subnetに置き、アプリのセキュリティグループからのみ許可するのが基本", cost:"ALBとFargateの稼働時間、Auroraのインスタンスとストレージで課金"},
  quiz:[
    {q:"DBを置くのに最も適したサブネットは？", choices:["public subnet","private subnet","isolated subnet（インターネット経路なし）","エッジロケーション"], answer:2, explain:"DBは外部経路を持たないisolated subnetが安全。"},
    {q:"Fargateの説明として正しいのは？", choices:["EC2を自分で管理する","サーバーレスでコンテナを実行できる","VMの管理サービス","DBサービス"], answer:1, explain:"Fargateはサーバー管理不要のコンテナ実行環境。"}]},

{ id:"d3", title:"外向き通信の設計", saa:true, priority:"セキュリティとコスト",
  story:"private subnetのアプリが、OSアップデートでインターネットへ出たい。S3へはインターネットを経由せずにアクセスしたい。",
  slots:[
    {label:"privateからインターネットへ（送信のみ）", answer:"NAT Gateway", hint:"送信専用の出口が無い"},
    {label:"S3へのプライベート接続", answer:"VPC Gateway Endpoint", hint:"AWS内部で完結する経路が不足"},
    {label:"経路の定義", answer:"Route Table", hint:"どこへ流すかのルールが無い"}],
  cards:["NAT Gateway","VPC Gateway Endpoint","Route Table","Internet Gateway","AWS WAF"],
  flow:["private subnetのアプリ","Route Table","NAT Gateway","インターネット"],
  incident:{q:"請求が想定より高い。構成図で疑うべき常時課金ポイントは？", choices:["Route Table","NAT Gatewayの時間課金とデータ処理料","VPC Gateway Endpoint","セキュリティグループ"], answer:1, explain:"NAT Gatewayは時間課金＋処理量課金。S3/DynamoDBはGateway Endpointで無料にできる。"},
  reading:{flow:"private→Route Table→NAT Gateway（public subnet）→Internet Gateway→外部。S3宛てはGateway Endpointへ", failure:"NAT GatewayはAZ単位。可用性を上げるならAZごとに配置する", cost:"NAT Gatewayが地味に高い。Endpointで逃がせる通信は逃がす"},
  quiz:[
    {q:"private subnetからインターネットへ送信のみ許可する仕組みは？", choices:["Internet Gateway","NAT Gateway","VPCピアリング","Direct Connect"], answer:1, explain:"NAT Gatewayは送信のみ許可し、外部からの接続は受け付けない。"},
    {q:"S3へのGateway Endpointの料金は？", choices:["時間課金","無料","リクエスト課金のみ","NATと同額"], answer:1, explain:"Gateway Endpoint（S3/DynamoDB）は無料で使える。"}]},

{ id:"d4", title:"単一障害点を潰せ", saa:true, priority:"可用性",
  story:"今の構成は1つのAZに全部入っている。AZ障害でもサービスを止めたくない。",
  slots:[
    {label:"複数AZへ振り分け", answer:"Application Load Balancer", hint:"AZをまたいで分散する入口が無い"},
    {label:"アプリの自動増減と置換", answer:"Amazon EC2 Auto Scaling", hint:"落ちた台を自動で補充する仕組みが不足"},
    {label:"DBの自動フェイルオーバー", answer:"Amazon RDS マルチAZ配置", hint:"DBの待機系が無い"}],
  cards:["Application Load Balancer","Amazon EC2 Auto Scaling","Amazon RDS マルチAZ配置","Amazon S3","AWS Budgets"],
  flow:["利用者","Application Load Balancer","Amazon EC2 Auto Scaling","Amazon RDS マルチAZ配置"],
  incident:{q:"AZ-aが障害になった。マルチAZ化済み構成で起きることは？", choices:["全停止する","ALBが正常なAZへ振り分け、RDSは待機系へフェイルオーバーする","データが消える","請求がゼロになる"], answer:1, explain:"ALBとAuto Scaling、RDSマルチAZでAZ障害を吸収できる。"},
  reading:{flow:"利用者→ALB→複数AZのアプリ→RDS（プライマリ＋別AZのスタンバイ）", failure:"単一AZ・単一台は単一障害点。ステートレス化して複数AZに散らす", cost:"冗長化の分だけ増える。可用性要件と相談"},
  quiz:[
    {q:"RDSマルチAZ配置の目的は？", choices:["読み取り性能の向上","自動フェイルオーバーによる高可用性","コスト削減","暗号化"], answer:1, explain:"マルチAZは可用性のため。読み取りスケールはリードレプリカ。"},
    {q:"単一障害点の説明として正しいのは？", choices:["そこが落ちると全体が止まる箇所","最も費用が高い箇所","最も速い箇所","暗号化されていない箇所"], answer:0, explain:"SPOF（単一障害点）を潰すのが可用性設計の基本。"}]},

{ id:"d5", title:"セキュリティ層を重ねる", saa:true, priority:"セキュリティ",
  story:"Webアプリを公開する。攻撃の遮断、インスタンス単位のファイアウォール、DBパスワードの保管を分担させる。",
  slots:[
    {label:"Web攻撃の遮断（入口）", answer:"AWS WAF", hint:"アプリ層の攻撃を止める壁が無い"},
    {label:"インスタンス単位のファイアウォール", answer:"Security Group", hint:"サーバーごとの許可ルールが不足"},
    {label:"DBパスワードの保管", answer:"AWS Secrets Manager", hint:"機密情報の置き場所が無い"}],
  cards:["AWS WAF","Security Group","AWS Secrets Manager","Amazon SQS","AWS Glue"],
  flow:["利用者","AWS WAF","Security Group","アプリ"],
  incident:{q:"SQLインジェクションの試行が急増した。まず効く対策は？", choices:["WAFのルールで遮断する","インスタンスを増やす","S3のクラスを変える","請求アラートを付ける"], answer:0, explain:"アプリ層攻撃はWAFで遮断するのが第一手。"},
  reading:{flow:"利用者→WAF→ALB→Security Groupで許可された通信だけアプリへ。パスワードはSecrets Managerから取得", failure:"Security Groupはステートフルで許可ルールのみ。Network ACLはサブネット単位で拒否も書ける", cost:"WAFはルール数とリクエスト数で課金"},
  quiz:[
    {q:"Security Groupの特徴は？", choices:["サブネット単位で拒否ルールが書ける","インスタンス単位でステートフル、許可ルールのみ","リージョン単位","DNSの機能"], answer:1, explain:"SGはインスタンス単位・ステートフル・許可のみ。NACLはサブネット単位で拒否可。"},
    {q:"アプリがDBパスワードを取得する安全な方法は？", choices:["コードに直書き","Secrets Managerから取得","S3に平文で置く","メールで共有"], answer:1, explain:"Secrets Managerなら暗号化保管と自動ローテーションができる。"}]},

{ id:"d6", title:"疎結合でピークを吸収", saa:true, priority:"スケーラビリティ",
  story:"キャンペーンで注文が跳ねる。受付と処理を切り離して、処理側は需要に応じて増やしたい。",
  slots:[
    {label:"注文の受付キュー", answer:"Amazon SQS", hint:"注文を溜める緩衝材が無い"},
    {label:"注文処理（イベント駆動）", answer:"AWS Lambda", hint:"キューを捌く実行環境が不足"},
    {label:"完了イベントの通知", answer:"Amazon SNS", hint:"完了を複数へ知らせる仕組みが無い"}],
  cards:["Amazon SQS","AWS Lambda","Amazon SNS","Amazon RDS","AWS WAF"],
  flow:["注文受付","Amazon SQS","AWS Lambda","Amazon SNS"],
  incident:{q:"キューの滞留が増え続ける。まず確認・対処すべきは？", choices:["Lambdaの同時実行数と処理時間","Route 53のレコード","S3のライフサイクル","IAMユーザーの数"], answer:0, explain:"捌く側のスループット不足。Lambdaの同時実行や処理の重さを見る。"},
  reading:{flow:"受付→SQSに積む→Lambdaが取り出して処理→SNSで完了通知", failure:"処理が落ちてもメッセージはキューに残る。再試行とデッドレターキューを設計する", cost:"使った分だけ。ピーク時だけ自動で増える"},
  quiz:[
    {q:"SQSを使う主な利点は？", choices:["同期処理の高速化","疎結合とピークの平準化","暗号化","DNS解決"], answer:1, explain:"キューで受け止めることで、処理側のペースで捌ける。"},
    {q:"処理に失敗し続けたメッセージの退避先は？", choices:["デッドレターキュー","S3 Glacier","Route 53","NAT Gateway"], answer:0, explain:"DLQに退避して後から調査・再処理する。"}]},

{ id:"d7", title:"監視と監査", saa:false, priority:"運用",
  story:"障害に早く気づきたいし、「誰が設定を変えたか」も後から追えるようにしたい。",
  slots:[
    {label:"メトリクス・ログ・アラーム", answer:"Amazon CloudWatch", hint:"状態を見張る仕組みが無い"},
    {label:"API操作の証跡", answer:"AWS CloudTrail", hint:"誰が何をしたかの記録が不足"},
    {label:"設定変更の追跡と評価", answer:"AWS Config", hint:"設定がルール通りかを見る仕組みが無い"}],
  cards:["Amazon CloudWatch","AWS CloudTrail","AWS Config","Amazon S3","AWS Lambda"],
  flow:["AWSリソース","Amazon CloudWatch","アラーム通知"],
  incident:{q:"「昨夜、誰かがセキュリティグループを変更した」犯人を特定するには？", choices:["CloudWatchのメトリクス","CloudTrailのAPI記録","Cost Explorer","Trusted Advisor"], answer:1, explain:"操作の証跡はCloudTrail。CloudWatchは状態の監視。"},
  reading:{flow:"リソース→CloudWatchにメトリクス/ログ→しきい値超えでアラーム通知。操作はCloudTrail、設定はConfig", failure:"監視（今どうなっているか）と監査（誰が何をしたか）は別物", cost:"ログ保存量とメトリクス数で課金。保存期間の設定が大事"},
  quiz:[
    {q:"CPU使用率のアラームを作るサービスは？", choices:["AWS CloudTrail","Amazon CloudWatch","AWS Artifact","Amazon Macie"], answer:1, explain:"メトリクスとアラームはCloudWatch。"},
    {q:"CloudTrailとConfigの違いとして正しいのは？", choices:["同じもの","CloudTrailは操作記録、Configは設定状態の追跡","Configは請求管理","CloudTrailはDNS"], answer:1, explain:"操作の証跡と設定の状態、見る対象が違う。"}]},

{ id:"d8", title:"コストの無駄を探せ", saa:true, priority:"コスト最適化",
  story:"請求がじわじわ増えている。構成図から無駄を見つけて削りたい。",
  slots:[
    {label:"予算超過の見張り", answer:"AWS Budgets", hint:"増え始めたことに気づく仕組みが無い"},
    {label:"無駄の推奨チェック", answer:"AWS Trusted Advisor", hint:"未使用リソースの指摘が不足"},
    {label:"古いログのアーカイブ", answer:"S3 ライフサイクルポリシー", hint:"溜まり続けるログの置き場所の見直しが無い"}],
  cards:["AWS Budgets","AWS Trusted Advisor","S3 ライフサイクルポリシー","Amazon EC2","AWS WAF"],
  flow:["利用状況","AWS Cost Explorer","AWS Budgets","アラート"],
  incident:{q:"使っていないEBSボリュームと、止め忘れた開発環境が見つかった。まずやることは？", choices:["全部削除する","利用状況を確認し、不要ならスナップショットを取って削除・停止する","インスタンスを大きくする","リージョンを移す"], answer:1, explain:"確認してから消す。Trusted Advisorの指摘が入口になる。"},
  reading:{flow:"Cost Explorerで内訳確認→Budgetsで見張り→Trusted Advisorの推奨を潰す", failure:"NAT Gateway、未使用EIP、古いスナップショット、ログ無期限保存が定番の無駄", cost:"定常利用はSavings Plans、止められるものは止める"},
  quiz:[
    {q:"コスト最適化の推奨事項を提示するサービスは？", choices:["AWS Trusted Advisor","AWS Shield","Amazon Polly","AWS Snowball"], answer:0, explain:"Trusted Advisorはコスト・セキュリティ・性能等の推奨を出す。"},
    {q:"S3の古いオブジェクトを自動で安いクラスへ移す仕組みは？", choices:["バージョニング","ライフサイクルポリシー","レプリケーション","静的ホスティング"], answer:1, explain:"ライフサイクルでクラス移行や削除を自動化できる。"}]},
];

// 使い分け道場: 似たサービス同士をシナリオで選ぶ。explain が「判断軸」。
const COMPARISON_SETS = [
{ id:"c-lb", domain:"tech", title:"ロードバランサー編", icon:"mdi-scale-balance",
  axis:"判断軸: HTTPの中身（パス・ホスト名）で振り分けるならALB、TCP/UDPをそのまま速く・固定IPで受けるならNLB、セキュリティアプライアンスを挟むならGateway Load Balancer。ELBはこれらの総称。",
  questions:[
    {q:"Webアプリで、/api はAPIサーバーへ、/images は画像サーバーへと、URLのパスごとに振り分けたい。使うべきロードバランサーは？", choices:["Application Load Balancer","Network Load Balancer","Gateway Load Balancer"], answer:0, explain:"判断軸は「HTTPの中身を見て振り分けるか」。パスやホスト名によるルーティングはL7のALBの仕事。NLBはL4で中身を見ない。"},
    {q:"オンラインゲームのサーバーを公開する。TCP接続を低遅延でさばき、クライアント側の許可リストに載せるため固定IPアドレスが欲しい。適するのは？", choices:["Application Load Balancer","Network Load Balancer","Gateway Load Balancer"], answer:1, explain:"判断軸は「L4でよいか・固定IPが要るか」。NLBはTCP/UDP対応で、AZごとに固定IP（Elastic IP）を割り当てられる。ALBのIPは固定できない。"},
    {q:"通信をサードパーティ製のファイアウォールや侵入検知アプライアンスの群に通して検査してからアプリへ届けたい。適するのは？", choices:["Application Load Balancer","Network Load Balancer","Gateway Load Balancer"], answer:2, explain:"判断軸は「検査アプライアンスを経由させるか」。Gateway Load BalancerはGENEVEでアプライアンス群へトラフィックを流す専用設計。"},
    {q:"「ELB」という言葉の意味として正しいのは？", choices:["L7専用のロードバランサーの名前","ALB・NLB・Gateway Load Balancerなどをまとめた総称","DNSサービスの別名"], answer:1, explain:"ELB（Elastic Load Balancing）は総称。試験では「ELB」とだけ書かれたら、どの種類かを文脈で判断する。"},
    {q:"1つのロードバランサーで、shop.example.com と blog.example.com を別々のサーバー群へ振り分けたい。適するのは？", choices:["Application Load Balancer","Network Load Balancer","Gateway Load Balancer"], answer:0, explain:"ホスト名ベースのルーティングはHTTPヘッダーを見る必要があるのでALB。NLBはIPとポートしか見ない。"},
    {q:"UDPを使うDNS風の自社プロトコルを、毎秒数百万リクエスト規模で受けたい。適するのは？", choices:["Application Load Balancer","Network Load Balancer","Gateway Load Balancer"], answer:1, explain:"UDP対応はNLBだけ（ALBはHTTP/HTTPS/WebSocket）。大量接続・低遅延もNLBの得意分野。"}]},

{ id:"c-db", domain:"tech", title:"データベース編", icon:"mdi-database-outline",
  axis:"判断軸: 表の関係性と複雑な検索・JOINが要るならRDS/Aurora（AuroraはMySQL/PostgreSQL互換で高性能・高可用）、キーで引く単純なアクセスを大量に捌くならDynamoDB。キャッシュはElastiCache、分析はRedshift。",
  questions:[
    {q:"既存のMySQLアプリを、SQLやJOINをそのままにAWSへ移したい。まず候補になるのは？", choices:["Amazon RDS","Amazon DynamoDB","Amazon Redshift"], answer:0, explain:"判断軸は「既存のRDBをそのまま持っていくか」。RDSはMySQL等のマネージドRDB。DynamoDBはNoSQLでJOINができず、書き換えが必要。"},
    {q:"PostgreSQL互換のまま、読み取りレプリカの自動追加やストレージの自動拡張、速いフェイルオーバーで可用性と性能を上げたい。適するのは？", choices:["Amazon RDS","Amazon Aurora","Amazon DynamoDB"], answer:1, explain:"AuroraはMySQL/PostgreSQL互換のAWS最適化RDB。互換性を保ちながら性能・可用性・自動スケーリングが欲しいときの選択。"},
    {q:"ECサイトのセッションとカートを、キー検索だけで毎秒数万件読み書きしたい。適するのは？", choices:["Amazon RDS","Amazon Aurora","Amazon DynamoDB"], answer:2, explain:"判断軸は「キーで引く単純アクセスを大量に捌くか」。DynamoDBはミリ秒応答のNoSQLで、JOINが要らない用途に強い。"},
    {q:"よく読まれる商品情報をメモリに置いて、DBへの問い合わせを減らし応答を速くしたい。適するのは？", choices:["Amazon DynamoDB","Amazon ElastiCache","Amazon Redshift"], answer:1, explain:"キャッシュ専用はElastiCache（Redis/Memcached互換）。DBそのものの置き換えではなく、前に置く層。"},
    {q:"数年分の売上データを集計・分析するデータウェアハウスが欲しい。適するのは？", choices:["Amazon Aurora","Amazon DynamoDB","Amazon Redshift"], answer:2, explain:"分析・集計特化は列指向のRedshift。トランザクション処理用のRDS/Auroraとは役割が違う。"},
    {q:"複数リージョンで同時に読み書きできる、グローバルなキーバリューストアが欲しい。適するのは？", choices:["Amazon RDS マルチAZ配置","Amazon DynamoDB グローバルテーブル","Amazon ElastiCache"], answer:1, explain:"マルチリージョンのアクティブ/アクティブ複製はDynamoDBグローバルテーブル。RDSマルチAZは同一リージョン内の可用性対策。"}]},

{ id:"c-s3", domain:"billing", title:"S3ストレージクラス編", icon:"mdi-archive-outline",
  axis:"判断軸: アクセス頻度と取り出しまでの許容時間で選ぶ。頻繁ならStandard、たまにだが即時ならStandard-IA、年数回で即時ならGlacier Instant、数時間待てる長期保管ならGlacier Deep Archive、頻度が読めないならIntelligent-Tiering。",
  questions:[
    {q:"毎日アクセスされるWebサイトの画像を置く。適したクラスは？", choices:["S3 Standard","S3 Standard-IA","S3 Glacier Deep Archive"], answer:0, explain:"頻繁にアクセスするデータはStandard。IAやGlacierは取り出し料金・時間がかかる分、保存料が安い設計。"},
    {q:"月に数回しか開かないが、開くときはすぐ欲しいバックアップ。適したクラスは？", choices:["S3 Standard","S3 Standard-IA","S3 Glacier Deep Archive"], answer:1, explain:"低頻度アクセスだが即時取り出しが要るならStandard-IA。最低保存期間30日と取り出し料金に注意。"},
    {q:"年に数回しか使わない医療画像アーカイブ。使うときはミリ秒で取り出したい。適したクラスは？", choices:["S3 Standard-IA","S3 Glacier Instant Retrieval","S3 Glacier Deep Archive"], answer:1, explain:"Glacier Instant Retrievalはアーカイブ価格帯で即時取り出しができる。Deep Archiveは取り出しに数時間かかる。"},
    {q:"法令で7年保管が義務のログ。普段は一切開かず、監査時に数時間待てる。最も安いのは？", choices:["S3 Standard-IA","S3 Glacier Instant Retrieval","S3 Glacier Deep Archive"], answer:2, explain:"長期保管で取り出し時間を許容できるならDeep Archiveが最安。最低保存期間は180日。"},
    {q:"アクセス頻度が読めないデータが大量にある。手作業でクラスを選び分けたくない。適したクラスは？", choices:["S3 Intelligent-Tiering","S3 Standard","S3 One Zone-IA"], answer:0, explain:"Intelligent-Tieringはアクセス状況を見て自動で階層を移す。頻度が予測できないときの選択。"},
    {q:"再生成できるサムネイル画像を安く置きたい。1つのAZが落ちたら消えても構わない。適したクラスは？", choices:["S3 Standard-IA","S3 One Zone-IA","S3 Glacier Instant Retrieval"], answer:1, explain:"One Zone-IAは単一AZ保存でStandard-IAより安い代わり、AZ障害で失われる。作り直せるデータ向け。"}]},

{ id:"c-msg", domain:"tech", title:"メッセージング編", icon:"mdi-message-processing-outline",
  axis:"判断軸: 溜めて順に処理するならSQS、複数の宛先へ一斉に知らせるならSNS、イベントを条件で振り分けるならEventBridge、大量のストリームをリアルタイムに流すならKinesis。",
  questions:[
    {q:"注文が殺到しても落とさず、処理側のペースで順番にさばきたい。適するのは？", choices:["Amazon SQS","Amazon SNS","Amazon EventBridge"], answer:0, explain:"キューに溜めて非同期処理するのがSQS。受付と処理を切り離してピークを吸収する。"},
    {q:"注文完了を、メール・SMS・自社アプリの3か所へ同時に知らせたい。適するのは？", choices:["Amazon SQS","Amazon SNS","Amazon Kinesis"], answer:1, explain:"1つのメッセージを複数の購読者へ届けるファンアウトはSNS。SQSは基本1つのコンシューマーが取り出す。"},
    {q:"S3にファイルが置かれたらLambdaを起動し、毎朝9時にも定時処理を走らせたい。イベントの振り分け役は？", choices:["Amazon SQS","Amazon SNS","Amazon EventBridge"], answer:2, explain:"AWSサービスやSaaSのイベントをルールで振り分け、スケジュール実行もできるのがEventBridge。"},
    {q:"Webサイトのクリックストリームを、リアルタイムに取り込んで順序を保ちながら分析基盤へ流したい。適するのは？", choices:["Amazon SQS","Amazon EventBridge","Amazon Kinesis Data Streams"], answer:2, explain:"大量データのストリーミング取り込みはKinesis。SQSはジョブの受け渡し用で、順序保証はFIFOでも用途が違う。"},
    {q:"金融取引の指示を、順序を厳密に守って重複なく処理したい。適するのは？", choices:["Amazon SQS 標準キュー","Amazon SQS FIFOキュー","Amazon SNS"], answer:1, explain:"順序保証と重複排除（exactly-once処理）が要るならFIFOキュー。標準キューは順序が保証されず重複もありうる。"},
    {q:"1つの注文イベントを、請求・在庫・配送の3システムがそれぞれ自分のペースで確実に処理したい。適した構成は？", choices:["SQSキューを3システムで共有する","SNSトピックから各システム専用のSQSキューへ配る","EventBridgeから直接3システムを同期呼び出しする"], answer:1, explain:"SNS→SQSのファンアウトが定番。各システムが専用キューを持つので、落ちてもメッセージが残り自分のペースで処理できる。"}]},

{ id:"c-mon", domain:"security", title:"監視・監査・検知編", icon:"mdi-radar",
  axis:"判断軸: 今の状態（メトリクス・ログ・アラーム）はCloudWatch、誰が何をしたか（API証跡）はCloudTrail、設定がルール通りかはAWS Config、脅威の検知はGuardDuty、脆弱性はInspector、機密データはMacie。",
  questions:[
    {q:"EC2のCPU使用率が80%を超えたら通知したい。使うサービスは？", choices:["Amazon CloudWatch","AWS CloudTrail","AWS Config"], answer:0, explain:"メトリクスとアラームはCloudWatch。「今どうなっているか」を見る道具。"},
    {q:"「昨夜、誰がセキュリティグループを変更したのか」を特定したい。見るべきは？", choices:["Amazon CloudWatch","AWS CloudTrail","Amazon GuardDuty"], answer:1, explain:"API操作の証跡はCloudTrail。「誰がいつ何をしたか」はこちら。"},
    {q:"S3バケットが公開設定になっていないか、設定変更の履歴とあわせて継続的に評価したい。適するのは？", choices:["AWS Config","AWS CloudTrail","Amazon Inspector"], answer:0, explain:"リソース設定の状態・変更履歴・ルール適合の評価はAWS Config。"},
    {q:"アカウント内で暗号通貨マイニングのような不審な通信や、侵害の兆候を自動検知したい。適するのは？", choices:["Amazon Inspector","Amazon GuardDuty","Amazon Macie"], answer:1, explain:"脅威検知はGuardDuty。ログを分析して悪意ある活動や侵害の兆候を見つける。"},
    {q:"EC2やコンテナイメージに既知の脆弱性（CVE）が無いかスキャンしたい。適するのは？", choices:["Amazon GuardDuty","Amazon Inspector","AWS Config"], answer:1, explain:"脆弱性スキャンはInspector。GuardDutyは脅威検知で、見る対象が違う。"},
    {q:"S3バケットの中に個人情報やクレジットカード番号が紛れていないか検出したい。適するのは？", choices:["Amazon Macie","Amazon GuardDuty","AWS CloudTrail"], answer:0, explain:"S3内の機密データ検出はMacie。機械学習で個人情報等を見つける。"}]},
];

const BADGES = [
  {id:"first", icon:"mdi-flag-checkered", label:"初クエストクリア", cond:s=>Object.keys(s.cleared).length>=1},
  {id:"quest5", icon:"mdi-map-marker-path", label:"クエスト5個クリア", cond:s=>Object.keys(s.cleared).filter(k=>k.startsWith("q")).length>=5},
  {id:"questall", icon:"mdi-island", label:"島クエスト制覇", cond:s=>QUESTS.every(q=>s.cleared[q.id])},
  {id:"diagram4", icon:"mdi-sitemap-outline", label:"構成図クエスト4ステージ", cond:s=>Object.keys(s.cleared).filter(k=>k.startsWith("d")).length>=4},
  {id:"diagramall", icon:"mdi-city-variant-outline", label:"構成図クエスト制覇", cond:s=>DIAGRAM_STAGES.every(d=>s.cleared[d.id])},
  {id:"mock80", icon:"mdi-clipboard-check-outline", label:"ミニ模試80%以上", cond:s=>s.bestMock>=80},
  {id:"level5", icon:"mdi-star-outline", label:"レベル5到達", cond:s=>levelOf(s.xp)>=5},
  {id:"compareall", icon:"mdi-scale-balance", label:"使い分け道場 全問正解", cond:s=>COMPARISON_SETS.every(set=>set.questions.every((_,i)=>s.answers[set.id+"-q"+i]&&s.answers[set.id+"-q"+i].correct))},
  {id:"review0", icon:"mdi-book-check-outline", label:"復習ゼロ達成", cond:s=>s.reviewClearedOnce===true},
];
function levelOf(xp){ return Math.floor(xp/300)+1; }
