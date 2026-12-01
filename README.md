# Vistula Task Manager Extended

- **Student ID:** 71669
- **Live app:** https://Siialitski71669.github.io/vistula-task-manager-extended/
- **Statistics:** https://Siialitski71669.github.io/vistula-task-manager-extended/statistics.html
- **info.json:** https://Siialitski71669.github.io/vistula-task-manager-extended/info.json

## Database
`database.sql` creates two tables.

| categories | type | notes |
|---|---|---|
| id | bigint | primary key, generated |
| name | text | required |

| tasks | type | notes |
|---|---|---|
| id | bigint | primary key, generated |
| title | text | required |
| description | text | optional |
| completed | boolean | default false |
| category_id | bigint | foreign key -> categories.id |

## Relationship
One category has many tasks; each task has one category (one-to-many). The foreign key `tasks.category_id` points at `categories.id`. If a category is deleted, its tasks keep existing with `category_id = null`.

## Example REST requests (Supabase)
```
GET    /rest/v1/categories?select=*
POST   /rest/v1/categories                         {"name":"University"}
GET    /rest/v1/tasks?select=*,categories(name)
GET    /rest/v1/tasks?category_id=eq.1
GET    /rest/v1/tasks?completed=eq.false
PATCH  /rest/v1/tasks?id=eq.1                      {"category_id":2}
```
Headers: `apikey` and `Authorization: Bearer <anon key>`. Only the public anon key is used; RLS policies are in `database.sql`.

## Pull Requests
- Statistics page (partner -> me): PR_LINK_1
- Statistics page (me -> partner): PR_LINK_2
