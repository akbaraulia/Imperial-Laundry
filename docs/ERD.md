# ERD

```mermaid
erDiagram
  User ||--o{ Session : owns
  User ||--o{ AuditLog : creates
  User ||--o{ FileAsset : uploads
  User ||--o{ Order : creates
  User ||--o{ OrderStatusHistory : changes
  User ||--o{ Payment : records
  User ||--o{ Notification : receives
  User ||--o{ Complaint : creates
  User ||--o{ ComplaintHistory : changes

  Customer ||--o{ Order : places
  Customer ||--o{ Complaint : has
  LaundryService ||--o{ OrderItem : used_by

  Order ||--o{ OrderItem : contains
  Order ||--o{ OrderStatusHistory : tracks
  Order ||--o{ OrderAttachment : has
  Order ||--o{ Payment : paid_by
  Order ||--o{ Complaint : receives

  FileAsset ||--o{ OrderAttachment : backs
  FileAsset ||--o{ ComplaintAttachment : backs

  Complaint ||--o{ ComplaintAttachment : has
  Complaint ||--o{ ComplaintHistory : tracks

  BusinessProfile ||--|| BusinessProfile : singleton
```
