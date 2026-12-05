# 05 — MongoDB Syllabus ([src/app/mongodb-fundamentals/](../mongodb-fundamentals/))

- **Root Documentation**: [README.md](../mongodb-fundamentals/README.md) | [PROGRESS-CHECKLIST.md](../mongodb-fundamentals/PROGRESS-CHECKLIST.md)
- **Totals**: 12 Concept Modules (**51** `.js` concept files) + **10** Interview Preparation files (**96** interview items; **63** files total).

---

## Concept Modules

### [01-fundamentals/](../mongodb-fundamentals/01-fundamentals/) (5 files)
- [what-is-mongodb-and-why.js](../mongodb-fundamentals/01-fundamentals/what-is-mongodb-and-why.js) — Document DB fundamentals & benefits
- [sql-vs-nosql.js](../mongodb-fundamentals/01-fundamentals/sql-vs-nosql.js) — SQL vs MongoDB mapping & use-case tradeoffs
- [database-collection-document.js](../mongodb-fundamentals/01-fundamentals/database-collection-document.js) — Hierarchy, 16MB limit, dynamic schema
- [bson-json-and-objectid.js](../mongodb-fundamentals/01-fundamentals/bson-json-and-objectid.js) — JSON vs BSON types & 12-byte `ObjectId` breakdown
- [installing-atlas-compass-and-shell.js](../mongodb-fundamentals/01-fundamentals/installing-atlas-compass-and-shell.js) — Atlas cloud, Compass GUI, `mongosh` & `.env` URIs

### [02-database-and-collections/](../mongodb-fundamentals/02-database-and-collections/) (3 files)
- [creating-and-switching-databases.js](../mongodb-fundamentals/02-database-and-collections/creating-and-switching-databases.js) — `use db`, lazy DB creation, `show dbs`
- [creating-listing-dropping-collections.js](../mongodb-fundamentals/02-database-and-collections/creating-listing-dropping-collections.js) — `createCollection`, `show collections`, `drop()`
- [inserting-and-viewing-documents-intro.js](../mongodb-fundamentals/02-database-and-collections/inserting-and-viewing-documents-intro.js) — First inserts & pretty inspection

### [03-crud-operations/](../mongodb-fundamentals/03-crud-operations/) (11 files)
- [insertOne.js](../mongodb-fundamentals/03-crud-operations/insertOne.js), [insertMany.js](../mongodb-fundamentals/03-crud-operations/insertMany.js) (`ordered` inserts)
- [find.js](../mongodb-fundamentals/03-crud-operations/find.js) (cursors & `.toArray()`), [findOne.js](../mongodb-fundamentals/03-crud-operations/findOne.js)
- [updateOne.js](../mongodb-fundamentals/03-crud-operations/updateOne.js) (`matchedCount` vs `modifiedCount`), [updateMany.js](../mongodb-fundamentals/03-crud-operations/updateMany.js), [replaceOne.js](../mongodb-fundamentals/03-crud-operations/replaceOne.js)
- [deleteOne-and-deleteMany.js](../mongodb-fundamentals/03-crud-operations/deleteOne-and-deleteMany.js), [upsert-basics.js](../mongodb-fundamentals/03-crud-operations/upsert-basics.js) (`$setOnInsert`), [countDocuments-and-distinct.js](../mongodb-fundamentals/03-crud-operations/countDocuments-and-distinct.js), [findOneAndUpdate-and-bulkWrite.js](../mongodb-fundamentals/03-crud-operations/findOneAndUpdate-and-bulkWrite.js)

### [04-query-operators/](../mongodb-fundamentals/04-query-operators/) (4 files)
- [comparison-operators.js](../mongodb-fundamentals/04-query-operators/comparison-operators.js) — `$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in`, `$nin`
- [logical-operators.js](../mongodb-fundamentals/04-query-operators/logical-operators.js) — `$and`, `$or`, `$not`, `$nor`
- [element-operators.js](../mongodb-fundamentals/04-query-operators/element-operators.js) — `$exists`, `$type` (`null` vs missing field trap)
- [array-and-regex-operators.js](../mongodb-fundamentals/04-query-operators/array-and-regex-operators.js) — `$all`, `$elemMatch`, `$size`, `$regex`

### [05-update-operators/](../mongodb-fundamentals/05-update-operators/) (4 files)
- [field-update-operators.js](../mongodb-fundamentals/05-update-operators/field-update-operators.js) — `$set`, `$unset`, `$inc`, `$mul`, `$rename`, `$setOnInsert`
- [array-push-addToSet-each.js](../mongodb-fundamentals/05-update-operators/array-push-addToSet-each.js) — `$push`, `$addToSet`, `$each`, `$slice`
- [array-pull-pop-and-positional.js](../mongodb-fundamentals/05-update-operators/array-pull-pop-and-positional.js) — `$pull`, `$pullAll`, `$pop`, `$`
- [updating-nested-documents.js](../mongodb-fundamentals/05-update-operators/updating-nested-documents.js) — Safe dot-notation updates vs object overwrite trap

### [06-projection-and-sorting/](../mongodb-fundamentals/06-projection-and-sorting/) (3 files)
- [projection-include-and-exclude.js](../mongodb-fundamentals/06-projection-and-sorting/projection-include-and-exclude.js) — `1`/`0` rules & `_id: 0` exception
- [sorting-ascending-descending.js](../mongodb-fundamentals/06-projection-and-sorting/sorting-ascending-descending.js) — `1`/`-1`, multi-field sorts & tie-breakers
- [limit-skip-and-pagination.js](../mongodb-fundamentals/06-projection-and-sorting/limit-skip-and-pagination.js) — Offset (`skip`+`limit`) vs Cursor/Keyset pagination

### [07-data-modeling/](../mongodb-fundamentals/07-data-modeling/) (4 files)
- [schema-design-and-embedded-documents.js](../mongodb-fundamentals/07-data-modeling/schema-design-and-embedded-documents.js) — Embedding 1:1 & bounded 1:Few
- [referenced-documents-and-embedding-vs-referencing.js](../mongodb-fundamentals/07-data-modeling/referenced-documents-and-embedding-vs-referencing.js) — Normalizing & N+1 avoidance
- [relationships-1-to-1-many-to-many.js](../mongodb-fundamentals/07-data-modeling/relationships-1-to-1-many-to-many.js) — 1:1, 1:Few, 1:Many, Many:Many bridge collections
- [data-duplication-and-choosing-structure.js](../mongodb-fundamentals/07-data-modeling/data-duplication-and-choosing-structure.js) — Extended Reference & Computed Patterns

### [08-aggregation/](../mongodb-fundamentals/08-aggregation/) (6 files)
- [aggregation-pipeline-basics.js](../mongodb-fundamentals/08-aggregation/aggregation-pipeline-basics.js) — Stage flow & putting `$match` early
- [match-project-sort-limit-skip.js](../mongodb-fundamentals/08-aggregation/match-project-sort-limit-skip.js) — `$match`, `$project` vs `$addFields`, `$sort`, `$skip`, `$limit`
- [group-and-accumulators.js](../mongodb-fundamentals/08-aggregation/group-and-accumulators.js) — `$group` (`_id`), `$sum`, `$avg`, `$min`, `$max`, `$push`, `$addToSet`
- [unwind-arrays.js](../mongodb-fundamentals/08-aggregation/unwind-arrays.js) — Flattening arrays & `preserveNullAndEmptyArrays`
- [lookup-joins-basics.js](../mongodb-fundamentals/08-aggregation/lookup-joins-basics.js) — `$lookup` left outer joins & pipeline joins
- [facet-and-addFields.js](../mongodb-fundamentals/08-aggregation/facet-and-addFields.js) — `$addFields`/`$set`, `$cond`, and `$facet` single-query pagination + total count

### [09-indexing-and-performance/](../mongodb-fundamentals/09-indexing-and-performance/) (3 files)
- [indexes-basics-and-types.js](../mongodb-fundamentals/09-indexing-and-performance/indexes-basics-and-types.js) — B-tree indexes, ESR rule, Left-Prefix, Multikey, TTL, Text
- [create-view-and-drop-indexes.js](../mongodb-fundamentals/09-indexing-and-performance/create-view-and-drop-indexes.js) — `createIndex`, `getIndexes`, `dropIndex`, partial unique indexes
- [explain-and-avoiding-collscan.js](../mongodb-fundamentals/09-indexing-and-performance/explain-and-avoiding-collscan.js) — `explain("executionStats")`, `COLLSCAN` vs `IXSCAN`, covered queries

### [10-validation/](../mongodb-fundamentals/10-validation/) (2 files)
- [schema-validation-jsonSchema.js](../mongodb-fundamentals/10-validation/schema-validation-jsonSchema.js) — `$jsonSchema`, `validationLevel`, `validationAction`, error `121`
- [unique-constraints-and-integrity.js](../mongodb-fundamentals/10-validation/unique-constraints-and-integrity.js) — Unique indexes (`E11000`), race conditions & cascade notes

### [11-transactions/](../mongodb-fundamentals/11-transactions/) (2 files)
- [transactions-and-acid-basics.js](../mongodb-fundamentals/11-transactions/transactions-and-acid-basics.js) — Multi-document `session.withTransaction` & ACID
- [atomic-operations-and-concerns.js](../mongodb-fundamentals/11-transactions/atomic-operations-and-concerns.js) — Single-document atomicity (`findOneAndUpdate`), Write/Read Concern

### [12-nodejs-driver/](../mongodb-fundamentals/12-nodejs-driver/) (4 files)
- [connecting-and-reusing-client.js](../mongodb-fundamentals/12-nodejs-driver/connecting-and-reusing-client.js) — `MongoClient` singleton pool & `globalThis` dev cache
- [crud-insert-and-find-in-nodejs.js](../mongodb-fundamentals/12-nodejs-driver/crud-insert-and-find-in-nodejs.js) — `insertOne`, `ObjectId.isValid`, `.toArray()`, `{ projection }`
- [crud-update-and-delete-in-nodejs.js](../mongodb-fundamentals/12-nodejs-driver/crud-update-and-delete-in-nodejs.js) — Whitelisting updates, `findOneAndUpdate`, `matchedCount`
- [error-handling-and-graceful-close.js](../mongodb-fundamentals/12-nodejs-driver/error-handling-and-graceful-close.js) — Mapping `BSONError`/`11000`/`121` & `SIGINT`/`SIGTERM` shutdown

---

## Interview Preparation ([INTERVIEW-PREPARATION/](../mongodb-fundamentals/INTERVIEW-PREPARATION/), 10 files, 96 items)
- [01-mongodb-fundamentals-questions.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/01-mongodb-fundamentals-questions.js) (10)
- [02-crud-and-operators-questions.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/02-crud-and-operators-questions.js) (13)
- [03-data-modeling-questions.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/03-data-modeling-questions.js) (8)
- [04-aggregation-questions.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/04-aggregation-questions.js) (10)
- [05-indexing-and-performance-questions.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/05-indexing-and-performance-questions.js) (9)
- [06-validation-transactions-and-driver-questions.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/06-validation-transactions-and-driver-questions.js) (9)
- [07-difference-questions.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/07-difference-questions.js) (15 pairs)
- [08-query-debugging-questions.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/08-query-debugging-questions.js) (8 debugging cases)
- [09-coding-and-query-problems.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/09-coding-and-query-problems.js) (8 problem categories)
- [10-real-world-scenarios.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/10-real-world-scenarios.js) (6 architecture scenarios)
