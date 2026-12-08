# 05 — MongoDB Syllabus ([src/app/mongodb-fundamentals/](../mongodb-fundamentals/))

- **Root Documentation**:
  - [README.md](../mongodb-fundamentals/README.md)
  - [PROGRESS-CHECKLIST.md](../mongodb-fundamentals/PROGRESS-CHECKLIST.md)
- **Totals**: 12 Concept Modules (**51** `.js` concept files) + **25** Interview Preparation files (**50** questions; **78** files total).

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
- [insertOne.js](../mongodb-fundamentals/03-crud-operations/insertOne.js)
- [insertMany.js](../mongodb-fundamentals/03-crud-operations/insertMany.js) (`ordered` inserts)
- [find.js](../mongodb-fundamentals/03-crud-operations/find.js) (cursors & `.toArray()`)
- [findOne.js](../mongodb-fundamentals/03-crud-operations/findOne.js)
- [updateOne.js](../mongodb-fundamentals/03-crud-operations/updateOne.js) (`matchedCount` vs `modifiedCount`)
- [updateMany.js](../mongodb-fundamentals/03-crud-operations/updateMany.js)
- [replaceOne.js](../mongodb-fundamentals/03-crud-operations/replaceOne.js)
- [deleteOne-and-deleteMany.js](../mongodb-fundamentals/03-crud-operations/deleteOne-and-deleteMany.js)
- [upsert-basics.js](../mongodb-fundamentals/03-crud-operations/upsert-basics.js) (`$setOnInsert`)
- [countDocuments-and-distinct.js](../mongodb-fundamentals/03-crud-operations/countDocuments-and-distinct.js)
- [findOneAndUpdate-and-bulkWrite.js](../mongodb-fundamentals/03-crud-operations/findOneAndUpdate-and-bulkWrite.js)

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

## Interview Preparation ([INTERVIEW-PREPARATION/](../mongodb-fundamentals/INTERVIEW-PREPARATION/), 25 files, 50 questions)
- [01-mongodb-basics.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/01-mongodb-basics.js) — Documents, collections, BSON & SQL vs NoSQL, choosing MongoDB vs relational DBs
- [02-create-and-read.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/02-create-and-read.js) — `insertOne`/`insertMany`, `find`, `findOne`, projection, `sort`, `limit` & `skip`
- [03-update-and-delete.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/03-update-and-delete.js) — `updateOne`/`updateMany`/`replaceOne`/`upsert`/`findOneAndUpdate`, deletes & soft delete
- [04-query-operators.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/04-query-operators.js) — Comparison & logical operators (`$gt`, `$in`, `$and`, `$or`), element/evaluation (`$exists`, `$type`, `$regex`, `$expr`)
- [05-update-operators.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/05-update-operators.js) — `$set`, `$unset`, `$inc`, `$rename`, `$min`, `$max`, array updates (`$push`, `$pull`, `$addToSet`, `$pop`, `$`)
- [06-arrays-and-embedded-docs.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/06-arrays-and-embedded-docs.js) — Querying arrays (`$all`, `$elemMatch`, `$size`), querying embedded docs with dot notation
- [07-indexes-basics.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/07-indexes-basics.js) — Index internals & types, compound indexes & the ESR rule
- [08-explain-and-performance.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/08-explain-and-performance.js) — `explain()` (`COLLSCAN` vs `IXSCAN`), query optimization, covered queries & slow query profiler
- [09-aggregation-basics.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/09-aggregation-basics.js) — Aggregation pipeline (`$match`, `$group`, `$project`, `$sort`), sales per category & top N customers
- [10-aggregation-advanced.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/10-aggregation-advanced.js) — `$lookup` joins & `$unwind`, `$facet`, `$bucket`, `$addFields` & `$count`
- [11-schema-design-basics.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/11-schema-design-basics.js) — Embedding vs referencing, modeling 1:1, 1:Many & Many:Many relationships
- [12-schema-patterns.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/12-schema-patterns.js) — Bucket, subset, computed & extended reference patterns, e-commerce/blog/chat schemas
- [13-data-validation.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/13-data-validation.js) — JSON Schema validation in MongoDB, Mongoose validation (`required`, `unique`, `enum`, custom)
- [14-mongoose-basics.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/14-mongoose-basics.js) — Mongoose schemas, models & connections, CRUD with `async/await` & error handling
- [15-mongoose-advanced.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/15-mongoose-advanced.js) — `populate`, virtuals, instance methods & statics, pre/post middleware, `lean()` & timestamps
- [16-transactions.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/16-transactions.js) — ACID & multi-document transactions, money transfer transaction in Node.js
- [17-replication.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/17-replication.js) — Replica sets (primary, secondary, elections), read preference, write concern & read concern
- [18-sharding.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/18-sharding.js) — Sharding & choosing a shard key, hashed vs ranged sharding, chunks, balancer & jumbo chunks
- [19-pagination-and-search.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/19-pagination-and-search.js) — `skip`/`limit` vs cursor pagination, text search & Atlas Search basics
- [20-duplicates-and-uniqueness.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/20-duplicates-and-uniqueness.js) — Unique indexes & `E11000` errors, finding & deduplicating duplicate records
- [21-security.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/21-security.js) — AuthN/AuthZ & RBAC, NoSQL injection prevention, network access & encryption
- [22-backup-and-streams.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/22-backup-and-streams.js) — `mongodump`/`mongorestore` & snapshots, Change Streams & real-time updates
- [23-nodejs-integration.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/23-nodejs-integration.js) — Connection pooling & env vars in Node/Express, full Express + Mongoose CRUD REST API
- [24-special-features.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/24-special-features.js) — TTL indexes, capped collections & GridFS, `ObjectId` structure & `_id` generation
- [25-interview-scenarios.js](../mongodb-fundamentals/INTERVIEW-PREPARATION/25-interview-scenarios.js) — Classic query challenges (2nd highest salary, conditional group, no orders), slow query diagnosis via `explain()`
