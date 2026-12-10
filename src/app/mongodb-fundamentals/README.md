# MongoDB Learning & Interview Preparation Library

A complete, beginner-friendly **MongoDB** learning and interview preparation library tailored for developers with **~1 year of experience** (targeting MERN / Next.js + Node.js backend interviews).

> Uses native **MongoDB shell (`mongosh`)** and the **official `mongodb` Node.js driver** — no Mongoose, no Express boilerplate, and every concept file includes runnable JavaScript examples/simulations.

---

## Learning Structure (14-Point Teaching Format)

Every concept file follows a consistent, practical structure:
1. Concept Name
2. What is it?
3. Why do we need it?
4. What problem does it solve?
5. Simple real-life analogy
6. Syntax (`mongosh` & Node.js driver)
7. Practical examples (runnable with `node <file>`)
8. Step-by-step code explanation
9. Expected output
10. Real-world usage
11. Common mistakes
12. Interview points
13. Quick revision
14. Practice exercises

---

## Curriculum Map

### `01-fundamentals/` (5 files)
- `what-is-mongodb-and-why.js`
- `sql-vs-nosql.js`
- `database-collection-document.js`
- `bson-json-and-objectid.js`
- `installing-atlas-compass-and-shell.js`

### `02-database-and-collections/` (3 files)
- `creating-and-switching-databases.js`
- `creating-listing-dropping-collections.js`
- `inserting-and-viewing-documents-intro.js`

### `03-crud-operations/` (11 files)
- `insertOne.js`
- `insertMany.js`
- `find.js`
- `findOne.js`
- `updateOne.js`
- `updateMany.js`
- `replaceOne.js`
- `deleteOne-and-deleteMany.js`
- `upsert-basics.js`
- `countDocuments-and-distinct.js`
- `findOneAndUpdate-and-bulkWrite.js`

### `04-query-operators/` (4 files)
- `comparison-operators.js`
- `logical-operators.js`
- `element-operators.js`
- `array-and-regex-operators.js`

### `05-update-operators/` (4 files)
- `field-update-operators.js`
- `array-push-addToSet-each.js`
- `array-pull-pop-and-positional.js`
- `updating-nested-documents.js`

### `06-projection-and-sorting/` (3 files)
- `projection-include-and-exclude.js`
- `sorting-ascending-descending.js`
- `limit-skip-and-pagination.js`

### `07-data-modeling/` (4 files)
- `schema-design-and-embedded-documents.js`
- `referenced-documents-and-embedding-vs-referencing.js`
- `relationships-1-to-1-many-to-many.js`
- `data-duplication-and-choosing-structure.js`

### `08-aggregation/` (6 files)
- `aggregation-pipeline-basics.js`
- `match-project-sort-limit-skip.js`
- `group-and-accumulators.js`
- `unwind-arrays.js`
- `lookup-joins-basics.js`
- `facet-and-addFields.js`

### `09-indexing-and-performance/` (3 files)
- `indexes-basics-and-types.js`
- `create-view-and-drop-indexes.js`
- `explain-and-avoiding-collscan.js`

### `10-validation/` (2 files)
- `schema-validation-jsonSchema.js`
- `unique-constraints-and-integrity.js`

### `11-transactions/` (2 files)
- `transactions-and-acid-basics.js`
- `atomic-operations-and-concerns.js`

### `12-nodejs-driver/` (4 files)
- `connecting-and-reusing-client.js`
- `crud-insert-and-find-in-nodejs.js`
- `crud-update-and-delete-in-nodejs.js`
- `error-handling-and-graceful-close.js`

### `INTERVIEW-PREPARATION/` (25 files, 50 questions)
- `01-mongodb-basics.js`
- `02-create-and-read.js`
- `03-update-and-delete.js`
- `04-query-operators.js`
- `05-update-operators.js`
- `06-arrays-and-embedded-docs.js`
- `07-indexes-basics.js`
- `08-explain-and-performance.js`
- `09-aggregation-basics.js`
- `10-aggregation-advanced.js`
- `11-schema-design-basics.js`
- `12-schema-patterns.js`
- `13-data-validation.js`
- `14-mongoose-basics.js`
- `15-mongoose-advanced.js`
- `16-transactions.js`
- `17-replication.js`
- `18-sharding.js`
- `19-pagination-and-search.js`
- `20-duplicates-and-uniqueness.js`
- `21-security.js`
- `22-backup-and-streams.js`
- `23-nodejs-integration.js`
- `24-special-features.js`
- `25-interview-scenarios.js`

---

## Tracking Progress

Use [PROGRESS-CHECKLIST.md](./PROGRESS-CHECKLIST.md) to check off each topic and interview module as you master it.

> Security tip: Never hardcode MongoDB Atlas credentials (`MONGODB_URI`) in source files—always use `.env.local` or environment variables.
