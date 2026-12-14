import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require2() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// ../../../../eywaria/packages/infrastructure/query/lite-query/src/model/clause/ordering/direction/LiteQueryOrderDirection.ts
var LiteQueryOrderDirection = Object.freeze({
  ASCENDING: "asc",
  DESCENDING: "desc"
});

// ../../../../eywaria/packages/infrastructure/query/lite-query/src/model/clause/ordering/null-placement/LiteQueryNullPlacement.ts
var LiteQueryNullPlacement = Object.freeze({
  FIRST: "first",
  LAST: "last"
});

// ../../../../eywaria/packages/infrastructure/query/lite-query/src/model/expression/kind/LiteQueryExpressionKind.ts
var LiteQueryExpressionKind = Object.freeze({
  LITERAL: "literal",
  FIELD: "field",
  PARAMETER: "parameter",
  CALL: "call",
  COMPARISON: "comparison",
  LOGICAL: "logical",
  NOT: "not",
  EXISTS: "exists"
});

// ../../../../eywaria/packages/infrastructure/query/lite-query/src/model/expression/operator/comparison/LiteQueryComparisonOperator.ts
var LiteQueryComparisonOperator = Object.freeze({
  EQUAL: "eq",
  NOT_EQUAL: "ne",
  GREATER_THAN: "gt",
  GREATER_THAN_OR_EQUAL: "gte",
  LESS_THAN: "lt",
  LESS_THAN_OR_EQUAL: "lte",
  IN: "in",
  NOT_IN: "notIn",
  CONTAINS: "contains",
  STARTS_WITH: "startsWith",
  ENDS_WITH: "endsWith",
  /**
   * The left operand is a collection that shares at least one member with the
   * right.
   *
   * Named for the collection rather than for the test - `arrayContainsAny`, not
   * `containsAny` - because `CONTAINS` above is substring containment over a
   * string, and an operator set where `contains` and `containsAny` differ in
   * which side is the collection is one nobody reads correctly twice.
   */
  ARRAY_CONTAINS_ANY: "arrayContainsAny",
  /** The left operand is a collection holding every member of the right. */
  ARRAY_CONTAINS_ALL: "arrayContainsAll"
});

// ../../../../eywaria/packages/infrastructure/query/lite-query/src/model/expression/operator/logical/LiteQueryLogicalOperator.ts
var LiteQueryLogicalOperator = Object.freeze({
  AND: "and",
  OR: "or"
});

// ../../../../eywaria/packages/infrastructure/query/lite-query/src/model/query/version/LiteQueryVersion.ts
var LITE_QUERY_VERSION = 1;

// ../../../../eywaria/packages/infrastructure/query/lite-query/src/model/vocabulary/query-kind/LiteQueryKind.ts
var LiteQueryKind = Object.freeze({
  READ: "read"
});

export {
  __require,
  __esm,
  __commonJS,
  __export,
  __toESM,
  __toCommonJS,
  LiteQueryOrderDirection,
  LiteQueryNullPlacement,
  LiteQueryExpressionKind,
  LiteQueryComparisonOperator,
  LiteQueryLogicalOperator,
  LITE_QUERY_VERSION,
  LiteQueryKind
};
//# sourceMappingURL=chunk-ATIADQSB.js.map